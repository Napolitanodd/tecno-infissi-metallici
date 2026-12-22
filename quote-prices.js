/* Sostituire con il listino aziendale prima della pubblicazione.
   Prezzi dimostrativi in euro per m², IVA e posa escluse. */
window.QUOTE_PRICES = {
  demo: true,
  minAreaPerWindow: 1,
  extraOpeningLeaf: 45,
  extraTiltLeaf: 60,
  materials: {
    standard: { label: 'Alluminio standard', rate: 320 },
    termico: { label: 'Alluminio a taglio termico', rate: 450 },
    legno: { label: 'Alluminio-legno', rate: 650 },
    pvc: { label: 'PVC', rate: 380 },
    legno_puro: { label: 'Legno', rate: 550 }
  }
};
