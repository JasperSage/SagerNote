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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.sagernote.android.data.LocalMediaAssetFile
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.JsonObject
import java.io.File

@Composable
internal fun InlineMediaPreview(card: JsonObject, mediaAsset: LocalMediaAssetFile?, mediaError: String?) {
    val kind = card.string("kind")
    val filename = card.string("filename")
    val source = mediaAsset?.takeIf { it.assetId == card.stringOrNull("assetId") }
    Spacer(Modifier.height(10.dp))
    if (source == null) {
        Text(
            mediaError ?: "正在读取原件…",
            style = MaterialTheme.typography.bodySmall,
            color = if (mediaError == null) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.error
        )
        return
    }
    when (kind) {
        "image" -> InlineImage(source.file, filename)
        "audio" -> InlineAudio(source)
        "video" -> InlineVideo(source, filename)
        else -> Text("原件已保存在本机资料库：$filename", style = MaterialTheme.typography.bodySmall)
    }
}

@Composable
private fun InlineImage(file: File, filename: String) {
    val bitmap by produceState<androidx.compose.ui.graphics.ImageBitmap?>(null, file.absolutePath) {
        value = withContext(Dispatchers.IO) {
            runCatching {
                val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
                BitmapFactory.decodeFile(file.absolutePath, bounds)
                if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return@runCatching null
                val options = BitmapFactory.Options()
                while (bounds.outWidth / options.inSampleSize > 1600 || bounds.outHeight / options.inSampleSize > 1600) {
                    options.inSampleSize *= 2
                }
                BitmapFactory.decodeFile(file.absolutePath, options)?.asImageBitmap()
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
private fun InlineAudio(asset: LocalMediaAssetFile) {
    var ready by remember(asset.file) { mutableStateOf(false) }
    var playing by remember(asset.file) { mutableStateOf(false) }
    var failed by remember(asset.file) { mutableStateOf(false) }
    var player by remember(asset.file) { mutableStateOf<MediaPlayer?>(null) }
    DisposableEffect(asset.file) {
        val current = runCatching {
            MediaPlayer().apply {
                setDataSource(asset.file.absolutePath)
                setOnPreparedListener { ready = true }
                setOnCompletionListener { playing = false }
                setOnErrorListener { _, _, _ -> failed = true; true }
                prepareAsync()
            }
        }.getOrElse { failed = true; null }
        player = current
        onDispose {
            current?.release()
            if (asset.temporary) asset.file.delete()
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
private fun InlineVideo(asset: LocalMediaAssetFile, filename: String) {
    var videoView by remember(asset.file) { mutableStateOf<VideoView?>(null) }
    AndroidView(
        factory = { viewContext ->
            VideoView(viewContext).apply {
                setVideoURI(Uri.fromFile(asset.file))
                val controls = MediaController(viewContext)
                controls.setAnchorView(this)
                setMediaController(controls)
                videoView = this
            }
        },
        modifier = Modifier.fillMaxWidth().height(220.dp)
    )
    DisposableEffect(asset.file) {
        onDispose {
            videoView?.stopPlayback()
            if (asset.temporary) asset.file.delete()
        }
    }
    Text(filename, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
}

private fun JsonObject.string(key: String): String = this[key].asTextOrNull().orEmpty()
private fun JsonObject.stringOrNull(key: String): String? = this[key].asTextOrNull()
private fun kotlinx.serialization.json.JsonElement?.asTextOrNull(): String? = when (this) {
    is kotlinx.serialization.json.JsonPrimitive -> if (isString) content else null
    else -> null
}
