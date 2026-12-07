package com.sagernote.android

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.lifecycle.viewmodel.compose.viewModel
import com.sagernote.android.ui.SagerApp
import com.sagernote.android.ui.SagerViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val model: SagerViewModel = viewModel()
            SagerApp(model)
        }
    }
}
