#!/usr/bin/env bash
# Compile l'APK signé dans apk/. Variables : PV_KEYSTORE, PV_KEYSTORE_PASSWORD, PV_VERSION_CODE (toujours croissant).
set -euo pipefail
cd "$(dirname "$0")/.."
: "${PV_KEYSTORE:?chemin de la clé manquant}" "${PV_KEYSTORE_PASSWORD:?mot de passe manquant}" "${PV_VERSION_CODE:?numéro de version manquant}"
npm run build
npx cap sync android
(cd android && ./gradlew assembleRelease --no-daemon -q)
cp android/app/build/outputs/apk/release/app-release.apk apk/PhytoVigie.apk
