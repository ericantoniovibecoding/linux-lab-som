<div align="center">

<img src="assets/img/logo.svg" width="48" height="48" alt="">

# Linux Lab · SOM

Practica Linux en una terminal simulada con **24 niveles**, **156 misiones** y **2 simulacros de examen**.

[**Abrir Linux Lab**](https://ericantoniovibecoding.github.io/linux-lab-som/) · [Guía de comandos](https://ericantoniovibecoding.github.io/linux-lab-som/guia.html) · [Usarlo en local](#uso-en-local) · [Informar de un problema](https://github.com/ericantoniovibecoding/linux-lab-som/issues)

<p>
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/html5/html5-original.svg" width="30" height="30" alt="HTML5" title="HTML5">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/css3/css3-original.svg" width="30" height="30" alt="CSS3" title="CSS3">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/javascript/javascript-original.svg" width="30" height="30" alt="JavaScript" title="JavaScript">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/json/json-original.svg" width="30" height="30" alt="JSON" title="JSON">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/python/python-original.svg" width="30" height="30" alt="Python" title="Python">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/playwright/playwright-original.svg" width="30" height="30" alt="Playwright" title="Playwright">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/git/git-original.svg" width="30" height="30" alt="Git" title="Git">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/github/github-original.svg" width="30" height="30" alt="GitHub" title="GitHub Pages">
  <img src="https://raw.githubusercontent.com/devicons/devicon/v2.17.0/icons/githubactions/githubactions-original.svg" width="30" height="30" alt="GitHub Actions" title="GitHub Actions">
</p>

</div>

Linux Lab es una herramienta de estudio para la UT4 de **Sistemas Operativos Monopuesto (0222)**. Puedes practicar desde un ordenador, una tableta o un móvil, sin cuenta y sin instalar Linux.

## Tu primera misión

1. Al abrir Linux Lab verás directamente los 24 niveles. Pulsa **Empezar nivel 1** para abrir *Primer contacto*. La primera misión te pide averiguar tu nombre de usuario.
2. Escribe `whoami` en la terminal y pulsa **Intro** o **Ejecutar**. Verás `alumno` y la marca de misión completada.
3. Elige la siguiente tarea. Al completar todas las misiones del nivel se desbloquea el siguiente.

| Si quieres… | Usa |
| --- | --- |
| Retomar el curso o repasar | Pulsa **Continuar nivel** para retomar la primera misión pendiente o elige un nivel desbloqueado en la lista. |
| Resolver una duda | **Pista** muestra una orientación. **Ver orden** escribe una solución en la terminal para que puedas probarla. |
| Consultar una orden | Pulsa **Guía de comandos** o **F2** para buscar una orden sin salir de la misión. En móvil, pulsa **Guía**. |
| Probar comandos sin cambiar tu puntuación | **Práctica libre**. En móvil, abre **Más → Práctica libre**. |
| Ampliar la terminal | **Pantalla completa** mantiene la misión, la pista y el progreso a la vista. Pulsa **Esc** o el mismo botón para salir. |

En pantallas pequeñas, alterna entre **Terminal** y **Misiones**. El teclado auxiliar incluye las flechas del historial, **Tab**, **Ctrl+C** y símbolos frecuentes.

## Guía rápida de comandos

Escribe una orden o describe lo que quieres hacer. Por ejemplo, **ver archivos ocultos** muestra primero `ls -a` y `ls -la`. Si escribes **dónde estoy**, aparece `pwd`. La búsqueda funciona sin conexión, admite sinónimos y no distingue tildes.

- **Sugerencias** destaca comandos del tema del nivel. Las sugerencias se mantienen al cambiar de misión.
- **Categorías** agrupa las 128 referencias en 10 temas. Las flechas permiten pasar de una página a otra, con un máximo de seis resultados por página.
- **Favoritos** reúne los comandos que marcas con la estrella. **Recientes** muestra los últimos 12 que hayas copiado o insertado. Ambas listas se guardan en este navegador.
- **Insertar** prepara la orden en la terminal y vuelve a tu misión. Si hay texto escrito, te pregunta antes de sustituirlo. Solo se ejecuta al pulsar **Intro** o **Ejecutar**. Desde la lista de niveles o la [guía independiente](https://ericantoniovibecoding.github.io/linux-lab-som/guia.html), abre la práctica libre.
- **Copiar** envía la orden al portapapeles. Para consultar la guía por separado, pulsa **Otra pestaña**.

<details>
<summary><strong>Atajos de teclado</strong></summary>

| Tecla | Acción |
| --- | --- |
| F2 / Esc | Abrir la guía o cerrarla sin perder la misión. |
| ↓ y luego Intro en la guía | Seleccionar el primer resultado e insertarlo en la terminal. |
| Intro en la terminal | Ejecutar la orden escrita. |
| Tab | Completar una orden o un nombre de archivo. |
| ↑ / ↓ | Recorrer el historial de la sesión. |
| Ctrl+C | Interrumpir la orden actual. |
| Ctrl+L | Limpiar la salida de la terminal. |
| q | Salir del visor de ayuda o de archivos. |
| Ctrl+O / Ctrl+X | Guardar y salir del editor nano simulado o salir sin guardar. |

</details>

## Qué se simula y qué se guarda

El [simulador](assets/js/app.js) interpreta las órdenes previstas en los [ejercicios y la guía](assets/js/missions.js). Recrea una sesión de Bash en Ubuntu, con archivos, usuarios, procesos, red, paquetes APT, el editor nano y ajustes de GRUB. Las órdenes se procesan en el navegador. No modifican tu equipo ni solicitan contraseñas reales.

- **Progreso.** El navegador guarda las misiones completadas y el nivel desbloqueado en ese dispositivo y perfil. El historial y los cambios de la máquina simulada duran solo durante la sesión. Si borras los datos del sitio o pulsas **Reiniciar progreso** y confirmas, perderás el avance guardado.
- **Sin conexión.** Abre el sitio con Internet por HTTPS la primera vez. Una vez instalada la caché, puedes volver a abrir el laboratorio y la guía sin conexión en navegadores compatibles. Si el navegador ofrece la opción de instalar la aplicación, puedes abrirla en una ventana independiente.

## Tecnologías

La aplicación es estática. Funciona sin servidor de aplicaciones, base de datos externa, frameworks ni paso de compilación.

| Tecnología | Función en Linux Lab |
| --- | --- |
| HTML5 y WAI-ARIA | La [interfaz](index.html) y la [guía](guia.html) utilizan secciones, diálogos, listas, barras de progreso y avisos para lectores de pantalla. |
| CSS, Grid, Flexbox y consultas de medios | Los [estilos](assets/css/styles.css) definen tipografía, enlaces y controles. La [guía](assets/css/guide.css), la [cuadrícula de niveles](assets/css/level-cards.css), los [controles táctiles](assets/css/touch.css) y la [vista ampliada](assets/css/fullscreen.css) se adaptan al espacio disponible. |
| SVG | El [icono](assets/img/logo.svg), los estados de los niveles y los controles se dibujan con gráficos vectoriales. |
| JavaScript, DOM y eventos de teclado y puntero | El [motor](assets/js/app.js) interpreta órdenes, valida resultados y actualiza la sesión. La [guía](assets/js/guide.js) busca y filtra las referencias. |
| Web Storage (`localStorage`) y JSON | Conservan las misiones resueltas, el nivel desbloqueado, los favoritos y los comandos recientes entre visitas. |
| Clipboard API | Copia comandos desde la guía. Si el navegador restringe el acceso, puedes seleccionar el texto manualmente. |
| Fullscreen API, Visual Viewport, `matchMedia` y `MutationObserver` | Sincronizan la [pantalla completa](assets/js/fullscreen.js) y la [vista móvil](assets/js/touch.js) con la misión activa, el tamaño visible y el teclado virtual. |
| Web App Manifest y Service Worker | El [manifiesto](manifest.webmanifest) describe la aplicación instalable. El [registro](assets/js/install.js) activa el servicio en HTTPS. |
| Fetch API, Cache Storage y eventos de conexión | El [service worker](sw.js) guarda los recursos, distingue los [errores 404](404.html) de los [fallos de conexión](offline.html) y permite reutilizar la copia local. Un [aviso](assets/js/connection.js) indica cuándo estás sin red. |
| Python 3, pip, Playwright y Chromium | Python ofrece un servidor local opcional. pip instala Playwright para ejecutar las [pruebas de navegador](tests/smoke.py) en Chromium. |
| Git, GitHub y GitHub Pages | Git gestiona las versiones. GitHub aloja el código y publica la raíz de `main` mediante el flujo de Pages de GitHub Actions. El archivo [`.nojekyll`](.nojekyll) permite servir los archivos estáticos directamente. |

La interfaz combina una estética propia de curso web de principios de los 2000 con paneles azules, controles con relieve y progreso verde. Los iconos de tecnologías del README proceden de [Devicon](https://github.com/devicons/devicon/tree/v2.17.0).

## Uso en local

Descarga el repositorio y abre `index.html`. Para usar un servidor local con Python, ejecuta este comando desde la carpeta del proyecto.

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Abre [http://127.0.0.1:8000/](http://127.0.0.1:8000/). Esta vista por HTTP permite practicar. El registro del servicio sin conexión requiere HTTPS en esta aplicación.

### Pruebas

Para probar la interfaz en Chromium, ejecuta estos comandos desde la raíz del proyecto.

```bash
python -m pip install -r tests/requirements.txt
python -m playwright install chromium
python tests/smoke.py
```

La prueba recorre las 156 misiones con almacenamiento de prueba. Comprueba el desbloqueo, la restauración del progreso, las pistas, el historial, la guía, el modo libre, la pantalla completa y los controles móviles. Revisa varios anchos entre 320 y 1440 píxeles y genera `tests/captura.png` y `tests/inicio.png`. Puedes indicar una instalación existente mediante la variable de entorno `CHROMIUM_PATH`.

## Créditos y licencias

Proyecto educativo no oficial de estudio personal, inspirado en los [materiales de Raúl Ibáñez](https://github.com/raulibanez/sistemas-operativos-monopuesto) y en su [sitio educativo](https://raulibanez.github.io/sistemas-operativos-monopuesto/). Complementa el material docente y no tiene afiliación oficial con su autor, Ubuntu ni Canonical.

Linux Lab reorganiza las misiones de la V4 e incorpora ejercicios, un simulador, validación e interfaz propios. El material educativo adaptado se distribuye bajo [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.es) y el código propio bajo MIT. Consulta [LICENSE.md](LICENSE.md) para ver la atribución y las condiciones completas.
