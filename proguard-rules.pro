# Manter classes essenciais do React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.infer.annotation.** { *; }

# Manter métodos anotados com ReactMethod (pontes React Native)
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}

# Manter interfaces Javascript do WebView (se usar)
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Manter enums para evitar problemas
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# Evitar obfuscação das classes usadas em Firebase (se usar)
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# Caso use SQLite via expo-sqlite, pode manter tudo assim:
-keep class expo.modules.sqlite.** { *; }

# Mantém classes de serialização Gson (se usar)
-keep class com.google.gson.** { *; }
-keepattributes Signature
-keepattributes *Annotation*

# Regras para evitar remover classes usadas via reflexão (ajuste se usar outras libs)
-keepclassmembers class * {
    @javax.inject.Inject <init>(...);
}

# Proibir otimizações que possam quebrar
-dontoptimize
-dontpreverify

# Ativa warnings (útil para debug)
#-printmapping mapping.txt
