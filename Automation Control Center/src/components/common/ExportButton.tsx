import { ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { jsPDF } from 'jspdf';
import { cn } from '@/utils/cn';

interface ExportButtonProps<T extends Record<string, unknown>> {
  data: T[];
  filename: string;
  className?: string;
  /** Use server-side PDF export (better for large datasets) */
  serverPdfPath?: string;
}

export function ExportButton<T extends Record<string, unknown>>({
  data,
  filename,
  className,
  serverPdfPath,
}: ExportButtonProps<T>) {
  const exportCsv = () => {
    if (!data.length) return;
    const headers = Object.keys(data[0]);
    const rows = data.map((row) => headers.map((h) => String(row[h] ?? '')).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    downloadBlob(csv, `${filename}.csv`, 'text/csv');
  };

  const exportJson = () => {
    downloadBlob(JSON.stringify(data, null, 2), `${filename}.json`, 'application/json');
  };

  const exportPdfClient = () => {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(filename, 14, 20);
    doc.setFontSize(10);
    let y = 30;
    data.slice(0, 30).forEach((row, i) => {
      doc.text(`${i + 1}. ${JSON.stringify(row).slice(0, 80)}`, 14, y);
      y += 8;
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
    });
    doc.save(`${filename}.pdf`);
  };

  const exportPdfServer = async () => {
    if (!serverPdfPath) return exportPdfClient();
    try {
      const res = await fetch(serverPdfPath);
      if (!res.ok) throw new Error('Server PDF failed');
      const blob = await res.blob();
      downloadBlob(blob, `${filename}.pdf`, 'application/pdf');
    } catch {
      exportPdfClient();
    }
  };

  const exportPdf = () => {
    if (serverPdfPath) {
      void exportPdfServer();
    } else {
      exportPdfClient();
    }
  };

  return (
    <div className={cn('inline-flex rounded-md border border-border', className)}>
      <button type="button" onClick={exportCsv} className="px-3 py-1.5 text-xs hover:bg-muted">
        CSV
      </button>
      <button type="button" onClick={exportJson} className="border-x border-border px-3 py-1.5 text-xs hover:bg-muted">
        JSON
      </button>
      <button type="button" onClick={exportPdf} className="inline-flex items-center gap-1 px-3 py-1.5 text-xs hover:bg-muted" title={serverPdfPath ? 'Server PDF' : 'Client PDF'}>
        <ArrowDownTrayIcon className="h-3.5 w-3.5" />
        PDF
      </button>
    </div>
  );
}

function downloadBlob(content: string | Blob, name: string, type: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

