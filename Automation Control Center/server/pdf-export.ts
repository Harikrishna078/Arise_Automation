import PDFDocument from 'pdfkit';
import type { RunIndexEntry } from './report-store';

export function generateRunsPdf(runs: RunIndexEntry[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).text('Automation Control Center — Test Runs Report', { underline: true });
    doc.moveDown();
    doc.fontSize(10).fillColor('#666').text(`Generated: ${new Date().toLocaleString()}`);
    doc.moveDown();

    if (!runs.length) {
      doc.fontSize(12).fillColor('#000').text('No runs to export.');
      doc.end();
      return;
    }

    runs.forEach((run, index) => {
      if (index > 0) doc.moveDown(0.5);
      doc.fontSize(12).fillColor('#000').text(`${index + 1}. ${run.name}`, { continued: false });
      doc.fontSize(9).fillColor('#333');
      doc.text(`   ID: ${run.id}  |  Status: ${run.status.toUpperCase()}`);
      doc.text(`   Browser: ${run.browser}  |  Env: ${run.environment}  |  Framework: ${run.framework}`);
      doc.text(
        `   Pass/Fail/Skip: ${run.passCount}/${run.failCount}/${run.skipCount}  |  Duration: ${Math.round(run.durationMs / 1000)}s`,
      );
      doc.text(`   Started: ${new Date(run.startedAt).toLocaleString()}`);
    });

    doc.moveDown();
    doc.fontSize(8).fillColor('#999').text(`Total runs: ${runs.length}`, { align: 'right' });
    doc.end();
  });
}
