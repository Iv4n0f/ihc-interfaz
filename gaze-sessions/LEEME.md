# Sesiones de mirada

Aquí se guardan las sesiones del seguimiento ocular:

- `<id>.json`: puntos de mirada con su tiempo, zona de la interfaz, elemento, coordenadas, duración y tamaño de pantalla.
- `<id>.png`: mapa de calor resumido de esa sesión.
- `<id>-snap-###.jpg`: capturas reales del estado de la página durante la sesión.

Cada archivo se genera desde el navegador al desactivar el seguimiento ocular o al abrir el mapa de calor. Los datos son locales y no se envían a ningún servicio externo.

Puedes revisar todas las sesiones en el visor:

```text
http://localhost:5173/visor.html
```

En el visor puedes reproducir la sesión: la línea de tiempo mueve el punto de mirada sobre la captura real de la página y muestra la zona correspondiente.

Para borrar una sesión, usa el botón **Borrar sesión** dentro del visor o del mapa de calor, o elimina manualmente el par de archivos.
