# Linux Lab – SOM

<img src="assets/img/logo.svg" alt="Logotipo de Linux Lab" width="72" height="72">

![HTML5](https://img.shields.io/badge/HTML5-estático-e34f26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-responsive-1572b6?logo=css3)
![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-f7df1e?logo=javascript&logoColor=black)
![Misiones](https://img.shields.io/badge/misiones-156-22c55e)
![Licencia del material](https://img.shields.io/badge/material-CC%20BY--SA%204.0-7258b5)

Laboratorio interactivo de terminal Linux para practicar la UT4 de Sistemas Operativos Monopuesto (0222). El objetivo es aprender a buscar y utilizar órdenes, no memorizarlas. No requiere Ubuntu, acceso a una consola real, cuentas ni servidor de aplicaciones.

> **Aviso de uso educativo**
>
> Este proyecto no oficial ha sido desarrollado exclusivamente con fines educativos y de estudio personal, como herramienta complementaria para practicar los contenidos del módulo de Sistemas Operativos Monopuesto (SOM) y preparar sus exámenes.
>
> Está inspirado en los materiales y ejercicios originales de Raúl Ibáñez. No pretende sustituir el material docente ni atribuirse su autoría. No existe afiliación oficial con el proyecto original.

## Uso

- Sitio previsto de GitHub Pages: https://ericantoniovibecoding.github.io/linux-lab-som/ (disponible cuando se active Pages).
- Descarga el repositorio y abre `index.html` en un navegador moderno. También puedes iniciar un servidor local con `python -m http.server 8000` y abrir http://localhost:8000.
- En la pantalla de inicio, organizada en tarjetas adaptables, selecciona el nivel disponible o pulsa **Continuar nivel**. Completa todas las misiones para desbloquear el siguiente nivel. La terminal y las tareas se muestran sin barra lateral de niveles. Pulsa **Inicio** para repasar los niveles ya desbloqueados. La [guía de comandos](guia.html) se abre en una pestaña independiente, con búsqueda, filtros por categoría y copia al portapapeles. Puedes consultarla durante los simulacros sin perder la misión abierta. El modo libre no modifica los resultados de las misiones. El botón **Pantalla completa** de la barra de la terminal amplía el espacio de trabajo sin perder la sesión; vuelve con el mismo botón o con Esc. Se usa la pantalla completa del navegador cuando está disponible y una vista ampliada en caso contrario. Las teclas táctiles siguen accesibles. En pantalla completa, una barra superior muestra el nivel, el enunciado de la misión actual, el progreso, una pista opcional y el avance a la siguiente misión o nivel cuando corresponda.

- La bienvenida cambia automáticamente según el progreso. En móviles, usa la navegación inferior, las vistas Terminal/Misiones y las teclas táctiles. En tablets horizontales, la terminal y las tareas se muestran juntas. El manifiesto y el service worker permiten instalación y uso sin conexión en navegadores compatibles, después de una primera carga correcta por HTTPS.

Si una ruta no existe, GitHub Pages muestra `404.html`. Si la conexión falla, el service worker sirve el contenido guardado o `offline.html`. La primera visita debe realizarse con conexión y la caché debe haberse instalado correctamente.

## Diseño

Interfaz propia inspirada en Ubuntu: berenjena, naranja, superficies planas, tipografía del sistema y controles táctiles. No es un producto oficial de Ubuntu ni de Canonical.

## Características

24 niveles con desbloqueo progresivo y pantalla de inicio, 156 misiones, simulacros de examen, terminal ficticia, validación automática, pistas y soluciones, guía buscable, autocompletado con Tab, historial con flechas, estadísticas y progreso local. Las operaciones de paquetes, red, GRUB y archivos son simuladas. El progreso se guarda únicamente en el navegador; no se recopilan datos ni se solicitan contraseñas reales.

## Estructura

```text
index.html             Interfaz del simulador
guia.html              Guía de comandos independiente
assets/css/styles.css  Tema y diseño adaptable
assets/css/level-cards.css  Cuadrícula de tarjetas de niveles
assets/js/missions.js  Niveles, misiones y guía
assets/js/app.js       Motor y controles
assets/js/guide.js     Búsqueda, filtros y copia de comandos
tests/                Pruebas de regresión
README.md              Documentación
LICENSE.md             Licencias y atribución
```

## Captura de pantalla

![Linux Lab V5: panel de misiones y terminal simulada](docs/captura.webp)

Captura histórica de la V5 durante las pruebas en Chromium (miniatura). Puedes generar una imagen a tamaño completo ejecutando la prueba de regresión.

## Pruebas

Para ejecutar la batería de regresión en Chromium (requiere Python y Playwright, solo para desarrollo):

```bash
python -m pip install playwright
python -m playwright install chromium
python tests/smoke.py
```

La prueba recorre las 156 misiones de los 24 niveles y verifica validación, controles, búsqueda, historial, autocompletado, modo libre, reinicio y restauración del progreso con un almacenamiento de prueba. Comprueba el diseño a 390, 768 y 1440 píxeles y genera capturas reales en `tests/captura.png` y `tests/inicio.png`. También comprueba el desbloqueo de los 24 niveles y la navegación entre inicio y práctica. No ejecuta órdenes reales del sistema.

Resultado de la V6: **156/156 misiones verificadas, 0 errores JavaScript**. V6.1 añade comprobaciones de la cuadrícula a cuatro resoluciones; ejecución pendiente. La prueba usa Chromium; Firefox y Safari quedan pendientes de comprobar.

## Créditos

- Raúl Ibáñez ([perfil](https://github.com/raulibanez)): autor del [material docente original](https://github.com/raulibanez/sistemas-operativos-monopuesto) y de su [sitio educativo](https://raulibanez.github.io/sistemas-operativos-monopuesto/).
- Linux Lab – SOM: simulación independiente desarrollada a partir de la V4, con misiones de práctica propias, reorganización de código y mejoras de interfaz y validación. No es una copia del motor original.

Los materiales educativos adaptados se atribuyen al autor y se distribuyen bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es). El repositorio original diferencia los materiales de su software, que cuenta con licencia MIT. Consulta [LICENSE.md](LICENSE.md) para más detalles.

## Publicación

En **Settings → Pages**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`, y pulsa Save. No es necesario compilar ni instalar dependencias para usar la aplicación.
