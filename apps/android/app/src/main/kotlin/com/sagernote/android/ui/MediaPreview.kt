package com.sagernote.android.ui

import android.graphics.BitmapFactory
import android.media.MediaPlayer
import android.net.Uri
import android.widget.MediaController
import android.widget.VideoView
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.sagernote.android.data.MediaAssetImport
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.JsonObject
import java.io.File
import java.util.Base64

@Composable
internal fun InlineMediaPreview(card: JsonObject, board: JsonObject) {
    val assetId = card.stringOrNull("assetId") ?: return
    val asset = board.objectAtPath("assets", assetId)
    val dataUrl = asset.stringOrNull("dataUrl") ?: return
    val kind = card.string("kind")
    Spacer(Modifier.height(10.dp))
    when (kind) {
        "image" -> InlineImage(dataUrl, card.string("filename"))
        "audio" -> InlineAudio(dataUrl)
        "video" -> InlineVideo(dataUrl, card.string("filename"))
        else -> Text("原件已保存在资料库备份中：${card.string("filename")}", style = MaterialTheme.typography.bodySmall)
    }
}

@Composable
private fun InlineImage(dataUrl: String, filename: String) {
    val bitmap by produceState<androidx.compose.ui.graphics.ImageBitmap?>(null, dataUrl) {
        value = withContext(Dispatchers.IO) {
            runCatching {
                val bytes = Base64.getDecoder().decode(dataUrl.substringAfter(',', ""))
                if (bytes.size > MediaAssetImport.MAX_BYTES) return@runCatching null
                val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
                if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return@runCatching null
                val options = BitmapFactory.Options()
                while (bounds.outWidth / options.inSampleSize > 1600 || bounds.outHeight / options.inSampleSize > 1600) {
                    options.inSampleSize *= 2
                }
                BitmapFactory.decodeByteArray(bytes, 0, bytes.size, options)?.asImageBitmap()
            }.getOrNull()
        }
    }
    if (bitmap == null) {
        Text("无法预览这张图片：$filename", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    } else {
        Image(
            bitmap = bitmap!!,
            contentDescription = filename,
            contentScale = ContentScale.Fit,
            modifier = Modifier.fillMaxWidth().heightIn(max = 250.dp)
        )
    }
}

@Composable
private fun InlineAudio(dataUrl: String) {
    val context = LocalContext.current
    val file by produceState<File?>(null, dataUrl) {
        value = withContext(Dispatchers.IO) { previewFile(context.cacheDir, dataUrl, ".audio") }
    }
    var ready by remember(file) { mutableStateOf(false) }
    var playing by remember(file) { mutableStateOf(false) }
    var failed by remember(file) { mutableStateOf(false) }
    var player by remember(file) { mutableStateOf<MediaPlayer?>(null) }
    DisposableEffect(file) {
        val current = file?.let { source ->
            runCatching {
                MediaPlayer().apply {
                    setDataSource(source.absolutePath)
                    setOnPreparedListener { ready = true }
                    setOnCompletionListener { playing = false }
                    setOnErrorListener { _, _, _ -> failed = true; true }
                    prepareAsync()
                }
            }.getOrElse { failed = true; null }
        }
        player = current
        onDispose {
            current?.release()
            file?.delete()
            player = null
        }
    }
    when {
        failed -> Text("无法播放这个音频文件。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.error)
        else -> FilledTonalButton(
            enabled = ready,
            onClick = {
                val current = player ?: return@FilledTonalButton
                if (playing) current.pause() else current.start()
                playing = !playing
            }
        ) { Text(if (playing) "暂停音频" else if (ready) "播放音频" else "正在准备音频…") }
    }
}

@Composable
private fun InlineVideo(dataUrl: String, filename: String) {
    val context = LocalContext.current
    val file by produceState<File?>(null, dataUrl) {
        value = withContext(Dispatchers.IO) { previewFile(context.cacheDir, dataUrl, safeExtension(filename)) }
    }
    val sourceFile = file
    if (sourceFile == null) {
        Text("无法准备视频预览。", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        return
    }
    var videoView by remember(sourceFile) { mutableStateOf<VideoView?>(null) }
    AndroidView(
        factory = { viewContext ->
            VideoView(viewContext).apply {
                setVideoURI(Uri.fromFile(sourceFile))
                val controls = MediaController(viewContext)
                controls.setAnchorView(this)
                setMediaController(controls)
                videoView = this
            }
        },
        modifier = Modifier.fillMaxWidth().height(220.dp)
    )
    DisposableEffect(sourceFile) {
        onDispose {
            videoView?.stopPlayback()
            sourceFile.delete()
        }
    }
}

private fun previewFile(cacheDir: File, dataUrl: String, extension: String): File? = runCatching {
    val bytes = Base64.getDecoder().decode(dataUrl.substringAfter(',', ""))
    if (bytes.size > MediaAssetImport.MAX_BYTES) return@runCatching null
    File.createTempFile("sagernote-preview-", extension, cacheDir).apply { writeBytes(bytes) }
}.getOrNull()

private fun safeExtension(filename: String): String {
    val extension = filename.substringAfterLast('.', "").takeIf { it.length in 1..8 && it.all { char -> char.isLetterOrDigit() } }
    return extension?.let { ".$it" } ?: ".video"
}

private fun JsonObject.string(key: String): String = this[key].asTextOrNull().orEmpty()
private fun JsonObject.stringOrNull(key: String): String? = this[key].asTextOrNull()
private fun JsonObject.objectAtPath(vararg keys: String): JsonObject {
    var value: kotlinx.serialization.json.JsonElement? = this
    keys.forEach { key -> value = (value as? JsonObject)?.get(key) }
    return value as? JsonObject ?: JsonObject(emptyMap())
}
private fun kotlinx.serialization.json.JsonElement?.asTextOrNull(): String? = when (this) {
    is kotlinx.serialization.json.JsonPrimitive -> if (isString) content else null
    else -> null
}
