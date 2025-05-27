# Manter classes essenciais do React Native
-keep class com.facebook.react.** { *; }
-keep class com.facebook.jni.** { *; }
-keep class com.facebook.infer.annotation.** { *; }

# Manter métodos anotados com ReactMethod (pontes React Native)
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}

# Manter interfaces Javascript do WebView (se usar react-native-webview)
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# Manter enums para evitar problemas
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}

# Manter classes do Firebase e Google Services (usado para logs e outros serviços)
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# Manter classes do Expo e módulos específicos (como expo-sqlite, expo-router)
-keep class expo.modules.** { *; }
-keep class expo.core.** { *; }

# Manter classes de serialização Gson (usado por algumas dependências do Expo e Firebase)
-keep class com.google.gson.** { *; }
-keepattributes Signature
-keepattributes *Annotation*

# Manter classes usadas via reflexão (comum em dependências como Dagger ou outras injeções)
-keepclassmembers class * {
    @javax.inject.Inject <init>(...);
}

# Manter classes específicas do React Native SVG (usado no AdvancedTimer e Quiz)
-keep class com.horcrux.svg.** { *; }

# Manter classes de AsyncStorage (usado para armazenamento local)
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# Evitar otimizações agressivas que possam quebrar o app
-dontoptimize
-dontpreverify

# Ativar warnings para debug (descomente se precisar de mais detalhes)
#-printmapping mapping.txt
