# Configuração do ambiente de desenvolvimento para o projeto Nave (React Native com Expo)
{ pkgs, ... }: {
  # Canal Nixpkgs: usa stable-24.05 para pacotes atualizados
  channel = "stable-24.05";
  # Pacotes necessários para desenvolvimento
  packages = [
    pkgs.nodejs_20
    pkgs.android-tools
    pkgs.jdk17
  ];
  # Variáveis de ambiente
  env = {
    EXPO_USE_FAST_RESOLVER = "1"; # Acelera resolução de dependências no Expo
  };
  idx = {
    # Extensões VS Code para desenvolvimento
    extensions = [
      "msjsdiag.vscode-react-native"
    ];
    workspace = {
      # Executado na criação do workspace
      onCreate = {
        install = ''
          npm ci --prefer-offline --no-audit --no-progress --timing
          npm i @expo/ngrok@^4.1.0
          npx expo-doctor
        '';
      };
      # Executado ao iniciar o workspace
      onStart = {
        android = ''
          echo -e "\033[1;33mStarting Android emulator...\033[0m"
          emulator -avd @Pixel_4_API_33 || echo "Emulador não encontrado"
          adb -s emulator-5554 wait-for-device && \
          npm run android -- --tunnel
        '';
      };
    };
    # Configuração de previews
    previews = {
      enable = true;
      previews = {
        web = {
          command = [ "npm" "run" "web" "--" "--port" "$PORT" ];
          manager = "web";
        };
        android = {
          command = [ "tail" "-f" "/dev/null" ]; # Placeholder, gerenciado via onStart
          manager = "web";
        };
      };
    };
  };
}