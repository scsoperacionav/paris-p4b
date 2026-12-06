// config/empresa.config.js — Paris
// Generado por tools/nueva-empresa.mjs el 2026-12-06.
// Ver todas las opciones disponibles en config/empresa.config.ejemplo.js.
// Lo que no esté acá toma el valor por defecto de js/config-loader.js.

window.APP_CONFIG = {
  empresa: {
    "tituloApp": "Control de Stock",
    "id": "paris",
    "nombre": "Paris",
    "nombreCorto": "Paris"
  },

  // Proyecto de Firebase PROPIO de esta empresa (su base de datos)
  firebase: {
    "apiKey": "AIzaSyBhMFEpCLnV-IceZ_1DGQfpiKj2wYi0D2g",
    "authDomain": "paris-p4b.firebaseapp.com",
    "projectId": "paris-p4b",
    "storageBucket": "paris-p4b.firebasestorage.app",
    "messagingSenderId": "762007952780",
    "appId": "1:762007952780:web:cbc0f9bd457ebafe7c4aa9"
  },

  // false = solo stock físico (cantidades). true = además precios, costos y compras.
  controlValores: false,

  regional: {
    "pais": "PY"
  },

  tema: {
    "primario": "#101B33",
    "acento": "#C77D14"
  },

  modulos: {
    "compras": false,
    "proveedores": true,
    "sectores": true,
    "reportes": true,
    "tomaInventario": true,
    "ajusteInventario": true,
    "ubicaciones": true
  },

  textos: {},
};
