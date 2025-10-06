async function sincronizarViajes() {
  const viajes = await getAllItems('viajes');
  const pendientes = viajes.filter(v => !v.sync);

  if (pendientes.length === 0) {
    syncStatus.textContent = 'Todos los viajes ya están sincronizados.';
    return;
  }

  // Bloquear botones mientras sincroniza
  btnSync.disabled = true;
  btnPDF.disabled = true;
  syncStatus.textContent = 'Sincronizando...';

  for (const v of pendientes) {
    await new Promise(r => setTimeout(r, 200)); // simulación de envío
    v.sync = true;
    await updateItem('viajes', v);
  }

  syncStatus.textContent = 'Sincronización completada ✅';
  cargarViajes();

  setTimeout(() => { syncStatus.textContent = ''; }, 4000); // limpiar mensaje

  // Desbloquear botones
  btnSync.disabled = false;
  btnPDF.disabled = false;
}

btnSync.addEventListener('click', sincronizarViajes);

btnPDF.addEventListener('click', async () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  btnPDF.disabled = true;
  btnSync.disabled = true;
  syncStatus.textContent = 'Generando PDF...';

  const viajes = await getAllItems('viajes');
  doc.setFontSize(14);
  doc.text('Viajes Guardados', 14, 20);

  let y = 30;
  viajes.forEach(v => {
    doc.text(`Fecha: ${v.fecha}, Camión: ${v.placa}, Origen: ${v.origen}, Destino: ${v.destino}, Lote: ${v.lote}`, 14, y);
    y += 10;
    if (y > 280) { doc.addPage(); y = 20; }
  });

  doc.save('viajes.pdf');

  syncStatus.textContent = 'PDF generado ✅';
  setTimeout(() => { syncStatus.textContent = ''; }, 3000);
  btnPDF.disabled = false;
  btnSync.disabled = false;
});
