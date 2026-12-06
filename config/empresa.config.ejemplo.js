// config/empresa.config.ejemplo.js
// ============================================================================
// PLANTILLA DE CONFIGURACIÓN POR EMPRESA
// ============================================================================
// Cada empresa tiene su propio repositorio y su propio proyecto de Firebase.
// Lo ÚNICO que cambia entre una empresa y otra es la carpeta config/:
//
//   config/empresa.config.js   ← este archivo, copiado y completado
//   config/manifest.json       ← lo genera tools/nueva-empresa.mjs
//   config/icon-192.png        ← (opcional) ícono propio de la empresa
//   config/icon-512.png        ← (opcional)
//
// Forma rápida:   node tools/nueva-empresa.mjs     (te hace las preguntas y
//                                                   genera todo lo de arriba)
// Forma manual:   copiá este archivo como config/empresa.config.js y completalo.
//
// Todo lo que NO completes toma un valor por defecto razonable (ver
// js/config-loader.js). Lo único obligatorio es el bloque "firebase" y
// empresa.nombre.
// ============================================================================

window.APP_CONFIG = {

  // --------------------------------------------------------------------------
  // Identidad de la empresa
  // --------------------------------------------------------------------------
  empresa: {
    id: 'mi-empresa',                // slug corto, sin espacios (se usa en nombres de archivo y localStorage)
    nombre: 'Mi Empresa S.A.',       // nombre que se muestra por defecto (el Admin lo puede pisar desde "Configuración")
    nombreCorto: 'Mi Empresa',       // para el menú lateral y la PWA
    tituloApp: 'Control de Stock',   // título de la pestaña del navegador
  },

  // --------------------------------------------------------------------------
  // Firebase: proyecto PROPIO de esta empresa (una base de datos por empresa).
  // Firebase Console > Configuración del proyecto > Tus apps > Config.
  // --------------------------------------------------------------------------
  firebase: {
    apiKey: 'TU_API_KEY',
    authDomain: 'TU_PROYECTO.firebaseapp.com',
    projectId: 'TU_PROYECTO',
    storageBucket: 'TU_PROYECTO.appspot.com',
    messagingSenderId: 'TU_SENDER_ID',
    appId: 'TU_APP_ID',
  },

  // --------------------------------------------------------------------------
  // Regional: país, moneda, formatos.
  // Con poner "pais" alcanza: el resto sale de un preset (PY, AR, UY, BR, CL,
  // BO, PE, CO, MX, US). Cualquier campo que pongas acá pisa al preset.
  // --------------------------------------------------------------------------
  regional: {
    pais: 'PY',
    // locale: 'es-PY',
    // moneda: { codigo: 'PYG', simbolo: 'Gs.', decimales: 0 },
    // identificadorFiscal: 'RUC',     // RUC, CUIT, RUT, CNPJ, NIT...
    // usaTimbrado: true,              // Paraguay: pide el timbrado en la factura de compra
    // placeholderFactura: '001-001-0000001',
  },

  // --------------------------------------------------------------------------
  // Colores de la marca (opcional). Cualquier color CSS válido.
  // --------------------------------------------------------------------------
  tema: {
    primario: '#101B33',   // menú lateral, botones principales, encabezados de PDF
    acento: '#C77D14',     // botones de acción ("+ Nuevo..."), foco
  },

  // --------------------------------------------------------------------------
  // Módulos habilitados. Lo que pongas en false desaparece del menú.
  // --------------------------------------------------------------------------
  modulos: {
    compras: true,            // facturas de compra (entradas con costo)
    proveedores: true,        // obligatorio si compras = true
    sectores: true,           // a quién se le entrega cada salida (gasto por sector)
    reportes: true,
    tomaInventario: true,
    ajusteInventario: true,
    activos: true,            // bienes con QR y ficha pública
  },

  // --------------------------------------------------------------------------
  // Movimientos
  // --------------------------------------------------------------------------
  movimientos: {
    // Permite cargar entradas de stock sin factura (desde "Movimientos").
    // Si lo dejás sin definir: se activa solo cuando el módulo compras está apagado.
    // entradaManual: false,
    sectorObligatorioEnSalida: true,   // se ignora si modulos.sectores = false
    permitirStockNegativo: false,
  },

  // --------------------------------------------------------------------------
  // Nombres que usa la empresa para cada cosa (singular, plural, género m/f).
  // Ej: una empresa le dice "Productos" y "Almacenes"; otra "Insumos" y
  // "Depósitos". Solo cambia lo que se MUESTRA, no la base de datos.
  // --------------------------------------------------------------------------
  textos: {
    insumo:    { singular: 'Insumo',    plural: 'Insumos',     genero: 'm' },
    deposito:  { singular: 'Depósito',  plural: 'Depósitos',   genero: 'm' },
    sector:    { singular: 'Sector',    plural: 'Sectores',    genero: 'm' },
    proveedor: { singular: 'Proveedor', plural: 'Proveedores', genero: 'm' },
    activo:    { singular: 'Activo',    plural: 'Activos',     genero: 'm' },
    // Ejemplo alternativo:
    // deposito: { singular: 'Almacén', plural: 'Almacenes', genero: 'm' },
    // insumo:   { singular: 'Mercadería', plural: 'Mercaderías', genero: 'f' },
  },

  // --------------------------------------------------------------------------
  // Insumos
  // --------------------------------------------------------------------------
  insumos: {
    unidadesMedida: ['unidad', 'kg', 'g', 'litro', 'ml', 'caja', 'paquete', 'metro'],
    unidadPorDefecto: 'unidad',
    // La alerta "amarilla" se muestra cuando el stock está entre el mínimo y
    // mínimo × este factor.
    factorAlertaMedia: 1.5,
  },

  // --------------------------------------------------------------------------
  // Activos (solo si modulos.activos = true)
  // --------------------------------------------------------------------------
  activos: {
    prefijoCodigo: 'ACT',   // ACT-00001
    digitosCodigo: 5,
    estados: [
      { id: 'activo', etiqueta: 'Activo', nivel: 'ok' },
      { id: 'mantenimiento', etiqueta: 'En mantenimiento', nivel: 'medio' },
      { id: 'baja', etiqueta: 'De baja', nivel: 'bajo' },
    ],
    // Niveles de ubicación física. Podés renombrarlos o apagar los que no uses.
    // (Las colecciones de Firestore siguen llamándose pisos/racks/filas/columnas.)
    ubicacion: {
      piso:    { habilitado: true, singular: 'Piso',    plural: 'Pisos',    genero: 'm', ejemplo: 'Ej: Planta baja, Piso 1' },
      rack:    { habilitado: true, singular: 'Rack',    plural: 'Racks',    genero: 'm', ejemplo: 'Ej: Rack A' },
      fila:    { habilitado: true, singular: 'Fila',    plural: 'Filas',    genero: 'f', ejemplo: 'Ej: Fila 3' },
      columna: { habilitado: true, singular: 'Columna', plural: 'Columnas', genero: 'f', ejemplo: 'Ej: Columna 2' },
    },
    mostrarCostoEnFormulario: true,
  },

  // --------------------------------------------------------------------------
  // Roles (opcional): solo cambia los NOMBRES que se muestran.
  // Los permisos reales viven en firestore.rules (ver docs/PERSONALIZAR.md).
  // --------------------------------------------------------------------------
  roles: {
    etiquetas: {
      // admin: 'Administrador',
      // supervisor: 'Supervisor',
      // encargado: 'Encargado de Depósito',
      // consulta: 'Consulta',
    },
  },
};
