"use strict";

(() => {
  const MAX_ASSET_BYTES = 8 * 1024 * 1024;
  const MAX_TOTAL_BYTES = 32 * 1024 * 1024;
  const MAX_MANIFEST_BYTES = 4 * 1024 * 1024;
  const MAX_ASSETS = 4096;
  const MAX_ARCHIVE_BYTES = 38 * 1024 * 1024;
  const MIME_PATTERN = /^[A-Za-z0-9][A-Za-z0-9.+-]*\/[A-Za-z0-9][A-Za-z0-9.+-]*$/;
  const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;
  const ASSET_PATH_PATTERN = /^assets\/[a-f0-9]{64}$/;
  const encoder = new TextEncoder();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < table.length; n++) {
      let value = n;
      for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      table[n] = value >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    let value = 0xffffffff;
    for (const byte of bytes) value = crcTable[(value ^ byte) & 0xff] ^ (value >>> 8);
    return (value ^ 0xffffffff) >>> 0;
  }

  function archiveError(message) {
    throw new Error(message);
  }

  function readZipDirectory(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 22 || bytes.length > MAX_ARCHIVE_BYTES) {
      archiveError("资料包大小不受支持。");
    }
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const searchStart = Math.max(0, bytes.length - 22 - 65535);
    let endOffset = -1;
    for (let offset = bytes.length - 22; offset >= searchStart; offset--) {
      if (view.getUint32(offset, true) !== 0x06054b50) continue;
      if (offset + 22 + view.getUint16(offset + 20, true) === bytes.length) {
        endOffset = offset;
        break;
      }
    }
    if (endOffset < 0) archiveError("资料包目录不完整或格式不受支持。");

    const disk = view.getUint16(endOffset + 4, true);
    const directoryDisk = view.getUint16(endOffset + 6, true);
    const diskCount = view.getUint16(endOffset + 8, true);
    const count = view.getUint16(endOffset + 10, true);
    const directorySize = view.getUint32(endOffset + 12, true);
    const directoryOffset = view.getUint32(endOffset + 16, true);
    if (disk || directoryDisk || diskCount !== count || count < 1 || count > MAX_ASSETS + 1 ||
        count === 0xffff || directorySize === 0xffffffff || directoryOffset === 0xffffffff ||
        directoryOffset + directorySize !== endOffset) {
      archiveError("资料包使用了不受支持的 ZIP 结构。");
    }

    const entries = [];
    const names = new Set();
    let cursor = directoryOffset;
    let totalAssetBytes = 0;
    let manifestCount = 0;
    for (let index = 0; index < count; index++) {
      if (cursor + 46 > endOffset || view.getUint32(cursor, true) !== 0x02014b50) {
        archiveError("资料包目录项目不完整。");
      }
      const versionMadeBy = view.getUint16(cursor + 4, true);
      const flags = view.getUint16(cursor + 8, true);
      const method = view.getUint16(cursor + 10, true);
      const checksum = view.getUint32(cursor + 16, true);
      const compressedSize = view.getUint32(cursor + 20, true);
      const size = view.getUint32(cursor + 24, true);
      const nameLength = view.getUint16(cursor + 28, true);
      const extraLength = view.getUint16(cursor + 30, true);
      const commentLength = view.getUint16(cursor + 32, true);
      const startDisk = view.getUint16(cursor + 34, true);
      const externalAttributes = view.getUint32(cursor + 38, true);
      const localOffset = view.getUint32(cursor + 42, true);
      const headerEnd = cursor + 46 + nameLength + extraLength + commentLength;
      if (headerEnd > endOffset || !nameLength || startDisk || compressedSize === 0xffffffff ||
          size === 0xffffffff || localOffset === 0xffffffff || (flags & 1) || (flags & ~0x0808) ||
          ![0, 8].includes(method)) {
        archiveError("資料包包含加密、超限或不受支持的文件。");
      }
      const name = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
      if (name.includes("\\") || name.split("/").some(part => part === ".." || part === "." || !part) ||
          !(name === "manifest.json" || ASSET_PATH_PATTERN.test(name)) || names.has(name)) {
        archiveError("资料包包含不安全、重复或额外的文件路径。");
      }
      names.add(name);
      if (name === "manifest.json") {
        manifestCount++;
        if (size > MAX_MANIFEST_BYTES) archiveError("资料包清单超过 4 MiB。");
      } else {
        if (size < 1 || size > MAX_ASSET_BYTES) archiveError("单个附件超过 8 MiB 或为空。");
        totalAssetBytes += size;
        if (totalAssetBytes > MAX_TOTAL_BYTES) archiveError("资料包附件总量超过 32 MiB。");
      }
      if ((method === 0 && compressedSize !== size) || compressedSize > MAX_ARCHIVE_BYTES) {
        archiveError("资料包压缩信息无效。");
      }
      const host = versionMadeBy >>> 8;
      const unixMode = externalAttributes >>> 16;
      if (host === 3 && (unixMode & 0xf000) === 0xa000) archiveError("资料包不允许包含符号链接。");

      let extra = cursor + 46 + nameLength;
      const extraEnd = extra + extraLength;
      while (extra < extraEnd) {
        if (extra + 4 > extraEnd) archiveError("资料包扩展信息不完整。");
        const id = view.getUint16(extra, true), length = view.getUint16(extra + 2, true);
        extra += 4;
        if (extra + length > extraEnd || id === 1) archiveError("资料包使用了不受支持的 ZIP64 扩展。");
        extra += length;
      }

      if (localOffset + 30 > directoryOffset || view.getUint32(localOffset, true) !== 0x04034b50) {
        archiveError("资料包本地文件头无效。");
      }
      const localFlags = view.getUint16(localOffset + 6, true);
      const localMethod = view.getUint16(localOffset + 8, true);
      const localChecksum = view.getUint32(localOffset + 14, true);
      const localCompressed = view.getUint32(localOffset + 18, true);
      const localSize = view.getUint32(localOffset + 22, true);
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
      const dataEnd = dataOffset + compressedSize;
      if (localFlags !== flags || localMethod !== method || dataEnd > directoryOffset ||
          decoder.decode(bytes.subarray(localOffset + 30, localOffset + 30 + localNameLength)) !== name ||
          (!(flags & 8) && (localChecksum !== checksum || localCompressed !== compressedSize || localSize !== size))) {
        archiveError("资料包本地文件信息与清单不一致。");
      }
      let localExtra = localOffset + 30 + localNameLength;
      const localExtraEnd = localExtra + localExtraLength;
      while (localExtra < localExtraEnd) {
        if (localExtra + 4 > localExtraEnd) archiveError("资料包本地扩展信息不完整。");
        const id = view.getUint16(localExtra, true), length = view.getUint16(localExtra + 2, true);
        localExtra += 4;
        if (localExtra + length > localExtraEnd || id === 1) archiveError("资料包本地头使用了不受支持的 ZIP64 扩展。");
        localExtra += length;
      }
      let recordEnd = dataEnd;
      if (flags & 8) {
        const descriptor = dataEnd;
        const signed = descriptor + 16 <= directoryOffset && view.getUint32(descriptor, true) === 0x08074b50 &&
          view.getUint32(descriptor + 4, true) === checksum &&
          view.getUint32(descriptor + 8, true) === compressedSize &&
          view.getUint32(descriptor + 12, true) === size;
        const unsigned = descriptor + 12 <= directoryOffset && view.getUint32(descriptor, true) === checksum &&
          view.getUint32(descriptor + 4, true) === compressedSize &&
          view.getUint32(descriptor + 8, true) === size;
        if (!signed && !unsigned) {
          archiveError("资料包附件结束标记无效。");
        }
        recordEnd = descriptor + (signed ? 16 : 12);
      }
      entries.push({ name, method, checksum, compressedSize, size, localOffset, recordEnd });
      cursor = headerEnd;
    }
    if (cursor !== endOffset || manifestCount !== 1) archiveError("资料包清单缺失或含有额外内容。");

    const physical = [...entries].sort((a, b) => a.localOffset - b.localOffset);
    let expectedOffset = 0;
    for (const entry of physical) {
      if (entry.localOffset !== expectedOffset) archiveError("资料包包含未列入清单的内容。");
      expectedOffset = entry.recordEnd;
    }
    if (expectedOffset !== directoryOffset) archiveError("资料包文件区与目录不连续。");
    return entries;
  }

  function dataUrlBytes(dataUrl) {
    if (typeof dataUrl !== "string") archiveError("附件内容不是 Base64 数据。");
    const comma = dataUrl.indexOf(",");
    const match = comma > 0 && /^data:([^;,]+);base64$/i.exec(dataUrl.slice(0, comma));
    if (!match) archiveError("附件必须使用 Base64 编码。");
    const mimeType = match[1].toLowerCase();
    if (!MIME_PATTERN.test(mimeType)) archiveError("附件 MIME 类型无效。");
    const encoded = dataUrl.slice(comma + 1);
    if (encoded.length > Math.ceil(MAX_ASSET_BYTES / 3) * 4) archiveError("单个附件超过 8 MiB。");
    let binary;
    try { binary = atob(encoded); } catch { archiveError("附件 Base64 数据无效。"); }
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
    if (bytes.length > MAX_ASSET_BYTES) archiveError("单个附件超过 8 MiB。");
    return { bytes, mimeType };
  }

  async function sha256(bytes) {
    if (!crypto?.subtle) archiveError("当前浏览器无法安全校验附件，未导入资料。");
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    return [...digest].map(value => value.toString(16).padStart(2, "0")).join("");
  }

  function toBase64(bytes) {
    let binary = "";
    const stride = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += stride) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + stride));
    }
    return btoa(binary);
  }

  async function pack(state) {
    if (!window.fflate?.zipSync) archiveError("资料包工具尚未加载，请刷新后重试。");
    const library = structuredClone(state);
    const members = Object.create(null);
    const descriptors = [];
    const included = new Map();
    let totalBytes = 0;

    for (const boardId of Object.keys(library.boards || {})) {
      const board = library.boards[boardId];
      for (const assetId of Object.keys(board.assets || {})) {
        const asset = board.assets[assetId];
        let bytes,mimeType;
        if(asset.blob instanceof Blob){
          if(asset.blob.size>MAX_ASSET_BYTES)archiveError("单个附件超过 8 MiB。");
          bytes=new Uint8Array(await asset.blob.arrayBuffer());
          mimeType=(asset.blob.type||asset.mimeType||"application/octet-stream").toLowerCase();
          if(!MIME_PATTERN.test(mimeType))archiveError("附件 MIME 类型无效。");
        }else if(asset.dataUrl){
          ({bytes,mimeType}=dataUrlBytes(asset.dataUrl));
        }else if(asset.storage==="sidecar"){
          archiveError("本机附件暂时无法读取，请在备份与恢复中恢复最近恢复点。");
        }else continue;
        if(!bytes.length){
          board.assets[assetId]={...asset,dataUrl:`data:${mimeType};base64,`};
          for(const key of ["blob","storage","byteSize","sha256","localPath"])delete board.assets[assetId][key];
          continue; // Keep empty attachments inline.
        }
        if(bytes.length>MAX_ASSET_BYTES)archiveError("单个附件超过 8 MiB。");
        const sha = await sha256(bytes);
        const path = `assets/${sha}`;
        if (!included.has(sha)) {
          totalBytes += bytes.length;
          if (totalBytes > MAX_TOTAL_BYTES) archiveError("资料库附件超过 32 MiB，请分批导出或移除较大的附件。");
          members[path] = bytes;
          included.set(sha, bytes.length);
        } else if (included.get(sha) !== bytes.length) archiveError("相同附件摘要的字节数不一致。");
        const filename = String(asset.filename || "attachment.bin");
        if (filename.length > 255) archiveError("附件文件名过长。");
        board.assets[assetId] = {
          ...asset,
          storage: "sidecar",
          filename,
          mimeType,
          byteSize: bytes.length,
          sha256: sha
        };
        delete board.assets[assetId].dataUrl;
        delete board.assets[assetId].blob;
        delete board.assets[assetId].localPath;
        descriptors.push({ boardId, assetId, sha256: sha, byteSize: bytes.length, path });
        if (descriptors.length > MAX_ASSETS) archiveError("资料库附件数量超过 4096 个。");
      }
    }

    const envelope = window.SagerLibrary.pack(library);
    const manifest = { format: "sagernote.bundle", version: 1, library: envelope, assets: descriptors };
    const manifestBytes = encoder.encode(JSON.stringify(manifest));
    if (manifestBytes.length > MAX_MANIFEST_BYTES) archiveError("资料包清单超过 4 MiB。");
    members["manifest.json"] = manifestBytes;
    const archive = window.fflate.zipSync(members, { level: 0 });
    if (archive.length > MAX_ARCHIVE_BYTES) archiveError("生成的资料包超过 38 MiB。");
    return archive;
  }

  async function unpack(file,{asBlobs=false}={}) {
    if (!file || !Number.isSafeInteger(file.size) || file.size < 22 || file.size > MAX_ARCHIVE_BYTES) {
      archiveError("资料包大小不受支持。");
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const entries = readZipDirectory(bytes);
    if (!window.fflate?.unzipSync) archiveError("资料包工具尚未加载，请刷新后重试。");
    let files;
    try { files = window.fflate.unzipSync(bytes); }
    catch { archiveError("资料包损坏或使用了不受支持的压缩方式。"); }
    const entryNames = new Set(entries.map(entry => entry.name));
    if (Object.keys(files).length !== entryNames.size || Object.keys(files).some(name => !entryNames.has(name))) {
      archiveError("资料包包含未列入清单的内容。");
    }
    for (const entry of entries) {
      const payload = files[entry.name];
      if (!(payload instanceof Uint8Array) || payload.length !== entry.size || crc32(payload) !== entry.checksum) {
        archiveError("资料包内容校验失败。");
      }
    }

    let manifest;
    try { manifest = JSON.parse(decoder.decode(files["manifest.json"])); }
    catch { archiveError("资料包清单无法读取。"); }
    if (manifest.format !== "sagernote.bundle" || manifest.version !== 1 ||
        manifest.library?.format !== "sagernote.library" || manifest.library.version !== 1 ||
        !manifest.library.state?.boards || !Array.isArray(manifest.assets)) {
      archiveError("资料包格式或版本不受支持。");
    }
    const state = structuredClone(manifest.library.state);
    const expected = new Map();
    for (const [boardId, board] of Object.entries(state.boards)) {
      for (const [assetId, asset] of Object.entries(board.assets || {})) {
        if (asset.storage !== "sidecar") continue;
        if (!ID_PATTERN.test(boardId) || !ID_PATTERN.test(assetId) || asset.dataUrl != null ||
            !/^[a-f0-9]{64}$/.test(asset.sha256 || "") || !Number.isSafeInteger(asset.byteSize) ||
            asset.byteSize < 1 || asset.byteSize > MAX_ASSET_BYTES || !MIME_PATTERN.test(asset.mimeType || "") ||
            typeof asset.filename !== "string" || !asset.filename.length || asset.filename.length > 255) {
          archiveError("资料包中的附件信息无效。");
        }
        expected.set(`${boardId}\0${assetId}`, asset);
      }
    }
    if (expected.size > MAX_ASSETS || manifest.assets.length > MAX_ASSETS) archiveError("资料库附件数量超过 4096 个。");

    const described = new Set();
    const expectedPaths = new Set(["manifest.json"]);
    const sizesByHash = new Map();
    for (const descriptor of manifest.assets) {
      const { boardId, assetId, sha256: sha, byteSize, path } = descriptor || {};
      const key = `${boardId}\0${assetId}`;
      const asset = expected.get(key);
      if (!asset || described.has(key) || !ID_PATTERN.test(boardId || "") || !ID_PATTERN.test(assetId || "") ||
          !/^[a-f0-9]{64}$/.test(sha || "") || !Number.isSafeInteger(byteSize) ||
          sha !== asset.sha256 || byteSize !== asset.byteSize || path !== `assets/${sha}` || !ASSET_PATH_PATTERN.test(path)) {
        archiveError("资料包附件清单与画板内容不一致。");
      }
      described.add(key);
      const priorSize = sizesByHash.get(sha);
      if (priorSize != null && priorSize !== byteSize) archiveError("同一附件摘要声明了不同的文件大小。");
      sizesByHash.set(sha, byteSize);
      expectedPaths.add(path);
    }
    if (described.size !== expected.size || entryNames.size !== expectedPaths.size ||
        [...entryNames].some(name => !expectedPaths.has(name))) {
      archiveError("资料包缺少附件或包含未声明的文件。");
    }

    const assetsByHash = new Map();
    for (const sha of sizesByHash.keys()) {
      const payload = files[`assets/${sha}`];
      if (!payload || await sha256(payload) !== sha) archiveError("附件摘要校验失败，未导入资料。");
      assetsByHash.set(sha, payload);
    }
    for (const [key, asset] of expected) {
      const [boardId, assetId] = key.split("\0");
      const payload = assetsByHash.get(asset.sha256);
      if(asBlobs){
        asset.blob=new Blob([payload],{type:asset.mimeType});
      }else{
        asset.dataUrl = `data:${asset.mimeType};base64,${toBase64(payload)}`;
        delete asset.storage;
        delete asset.byteSize;
        delete asset.sha256;
      }
      state.boards[boardId].assets[assetId] = asset;
    }
    return window.SagerLibrary.unpack({ ...manifest.library, state });
  }

  window.SagerBundle = { pack, unpack };
})();

