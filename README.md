# ThorBound Aimbot — Proyecto Android (APK)

Desarrollado por **PeruvianHosting.Net**

Este proyecto empaqueta `https://thorbound.net/` junto con todos los módulos del aimbot (v11) dentro de una app Android en pantalla completa horizontal, con soporte táctil para arrastrar el panel y botones flotantes (`AIM` y `DISPARAR`).

## Cómo generar el `.apk` sin instalar Android Studio (GitHub Actions)

1. Crea un repositorio nuevo en GitHub (puede ser **Privado**).
2. Sube todo el contenido de esta carpeta al repositorio (asegúrate de incluir `.github/workflows/build-apk.yml`).
3. Ve a la pestaña **Actions** de tu repositorio en GitHub.
4. Espera ~2 minutos a que termine el flujo **Build ThorBound Aimbot APK**.
5. Haz clic en la ejecución completada y descarga el archivo **`ThorBound-Aimbot-APK`** en la sección **Artifacts**.
6. Descomprime `app-debug.apk`, pásalo a tu celular Android e instálalo (habilitando *Orígenes desconocidos*).

## Controles en celular
* **Botón flotante `AIM`** (esquina inferior izquierda): muestra u oculta el panel.
* **Botón flotante `DISPARAR`**: dispara con el ángulo y fuerza calculados (visible solo en partida).
* **Mover panel**: mantén presionado el título verde superior y arrástralo con el dedo a cualquier esquina.
