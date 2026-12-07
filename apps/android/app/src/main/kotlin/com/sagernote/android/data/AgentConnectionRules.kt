package com.sagernote.android.data

import java.net.URI

object AgentConnectionRules {
    fun canReuseApiKey(savedEndpoint: String, newEndpoint: String): Boolean = savedEndpoint == newEndpoint

    fun validateEndpoint(endpoint: String) {
        val uri = runCatching { URI(endpoint) }
            .getOrElse { throw IllegalArgumentException("API 地址格式无效。") }
        require(uri.scheme?.equals("https", ignoreCase = true) == true && !uri.host.isNullOrBlank()) {
            "API 地址必须使用 HTTPS。"
        }
        require(uri.rawUserInfo == null && uri.rawQuery == null && uri.rawFragment == null) {
            "API 地址不能包含用户名、密码、查询参数或片段。"
        }
    }
}
