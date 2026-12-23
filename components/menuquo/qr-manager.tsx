'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  Download,
  ExternalLink,
  Printer,
  QrCode,
  RefreshCw,
  ScanLine,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CopyButton } from '@/components/menuquo/copy-button';
import { EmptyState } from '@/components/menuquo/page-header';
import { useAction } from '@/hooks/use-action';
import {
  createQrCode,
  deleteQrCode,
  regenerateQrCodes,
} from '@/lib/actions/qr';
import { formatDate } from '@/lib/utils';

export type QrDTO = {
  id: number;
  type: string;
  tableIdentifier: string | null;
  label: string | null;
  qrDataUrl: string;
  scanCount: number;
  lastScannedAt: string | null;
};

function fileNameFor(restaurantSlug: string, qr: QrDTO) {
  if (qr.type === 'table' && qr.tableIdentifier) {
    return `${restaurantSlug}-table-${qr.tableIdentifier.toLowerCase()}-qr.png`;
  }
  return `${restaurantSlug}-menu-qr.png`;
}

export function QrManager({
  restaurant,
  qrs,
  publicUrl,
  canEdit,
}: {
  restaurant: { name: string; slug: string; status: string };
  qrs: QrDTO[];
  publicUrl: string;
  canEdit: boolean;
}) {
  const { run, pending } = useAction();
  const [open, setOpen] = useState(false);
  const [qrType, setQrType] = useState<'menu' | 'table'>('menu');
  const [label, setLabel] = useState('');
  const [tableName, setTableName] = useState('');
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [printing, setPrinting] = useState<QrDTO | null>(null);

  function openCreateDialog() {
    setQrType(qrs.some((q) => q.type === 'menu') ? 'table' : 'menu');
    setLabel('');
    setTableName('');
    setOpen(true);
  }

  async function submitQr(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData();
    fd.set('type', qrType);
    fd.set('label', label);
    if (qrType === 'table') fd.set('tableIdentifier', tableName);
    const result = await run(createQrCode, fd, {
      successMessage: 'QR code created.',
    });
    if (result.ok) setOpen(false);
  }

  async function handleDelete(qr: QrDTO) {
    if (
      !window.confirm(
        `Delete “${qr.label || 'this QR code'}”? Printed copies will stop working after deletion.`
      )
    )
      return;
    const fd = new FormData();
    fd.set('id', String(qr.id));
    await run(deleteQrCode, fd, { successMessage: 'QR code deleted.' });
  }

  async function handleRegenerate() {
    await run(regenerateQrCodes, undefined, {
      successMessage: (data) => {
        void data;
        return 'All QR codes refreshed.';
      },
    });
  }

  function handlePrint(qr: QrDTO) {
    setPrinting(qr);
    window.setTimeout(() => {
      window.print();
      setPrinting(null);
    }, 180);
  }

  return (
    <>
      <div className={printing ? 'print:hidden' : undefined}>
        {/* Public link card */}
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-warm-border bg-white p-4 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-400">
              Public menu link
            </p>
            <p className="mt-1 truncate font-mono text-sm text-stone-800">{publicUrl}</p>
            <p className="mt-1 text-xs text-stone-500">
              Every QR code opens a permanent MENQUO link that redirects here and counts scans.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <CopyButton value={publicUrl} label="Copy link" />
            {restaurant.status === 'active' && (
              <Button asChild variant="outline" size="sm" className="rounded-full bg-white">
                <Link href={`/r/${restaurant.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="size-3.5" />
                  Open menu
                </Link>
              </Button>
            )}
          </div>
        </div>

        {!canEdit && (
          <p className="mb-5 rounded-xl border border-warm-border bg-[hsl(30_40%_98%)] px-4 py-3 text-xs text-stone-500">
            You can view and download QR codes. Ask the restaurant owner for manager access to
            create or delete them.
          </p>
        )}

        {canEdit && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-stone-500">
              {qrs.length} active QR code{qrs.length === 1 ? '' : 's'}
              {restaurant.status !== 'active' && (
                <span className="ml-2 text-amber-700">
                  · Public menu is not live until an admin activates the restaurant.
                </span>
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="rounded-full bg-white"
                onClick={handleRegenerate}
                disabled={pending || qrs.length === 0}
              >
                <RefreshCw className="size-3.5" />
                Refresh images
              </Button>
              <Button
                type="button"
                size="sm"
                className="rounded-full"
                onClick={openCreateDialog}
                disabled={pending}
              >
                <QrCode className="size-3.5" />
                New QR code
              </Button>
            </div>
          </div>
        )}

        {qrs.length === 0 ? (
          <EmptyState
            icon={<QrCode className="size-5" />}
            title="No QR codes yet"
            description={
              canEdit
                ? 'Create a main menu QR for the entrance, or generate a separate code for each table to track where scans come from.'
                : 'The restaurant owner hasn’t generated any QR codes yet.'
            }
            action={
              canEdit ? (
                <Button type="button" className="rounded-full" onClick={openCreateDialog}>
                  <QrCode className="size-4" />
                  Create your first QR code
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {qrs.map((qr) => {
              const isTable = qr.type === 'table';
              return (
                <article
                  key={qr.id}
                  className="flex flex-col rounded-2xl border border-warm-border bg-white p-5 shadow-[0_1px_2px_rgb(43_26_18_/_0.03)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                          isTable
                            ? 'bg-sage-soft text-sage'
                            : 'bg-primary/10 text-primary'
                        }`}
                      >
                        {isTable ? (
                          <>Table {qr.tableIdentifier || '—'}</>
                        ) : (
                          <>Main menu</>
                        )}
                      </span>
                      <h3 className="mt-2 truncate font-display text-base font-bold text-stone-900">
                        {qr.label || (isTable ? `Table ${qr.tableIdentifier}` : 'Menu QR code')}
                      </h3>
                    </div>
                    <div className="hidden shrink-0 rounded-xl border border-warm-border bg-white p-1.5 sm:block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={qr.qrDataUrl}
                        alt={`QR code: ${qr.label || 'Menu'}`}
                        className="size-20 rounded-md object-contain"
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-center rounded-xl border border-warm-border bg-[hsl(30_45%_98%)] p-4 sm:hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qr.qrDataUrl}
                      alt={`QR code: ${qr.label || 'Menu'}`}
                      className="size-40 rounded-lg object-contain"
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-4 border-t border-warm-border/70 pt-3 text-xs text-stone-500">
                    <span className="inline-flex items-center gap-1.5">
                      <ScanLine className="size-3.5 text-primary" />
                      <span className="font-semibold text-stone-800">{qr.scanCount}</span> scan
                      {qr.scanCount === 1 ? '' : 's'}
                    </span>
                    <span className="truncate">
                      {qr.lastScannedAt
                        ? `Last scan ${formatDate(qr.lastScannedAt)}`
                        : 'Not scanned yet'}
                    </span>
                  </div>

                  <div className="mt-4 grid flex-1 grid-cols-2 gap-2">
                    <Button
                      asChild
                      variant="default"
                      size="sm"
                      className="col-span-2 rounded-full"
                    >
                      <a
                        href={qr.qrDataUrl}
                        download={fileNameFor(restaurant.slug, qr)}
                        onClick={() => {
                          setDownloadingId(qr.id);
                          window.setTimeout(() => setDownloadingId(null), 1500);
                        }}
                      >
                        <Download className="size-3.5" />
                        {downloadingId === qr.id ? 'Downloading…' : 'Download PNG'}
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full bg-white"
                      onClick={() => handlePrint(qr)}
                    >
                      <Printer className="size-3.5" />
                      Print
                    </Button>
                    {canEdit ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full border-red-200 bg-white text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => handleDelete(qr)}
                        disabled={pending}
                      >
                        <Trash2 className="size-3.5" />
                        Delete
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="rounded-full bg-white"
                        onClick={() => handlePrint(qr)}
                      >
                        <Printer className="size-3.5" />
                        Print card
                      </Button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-warm-border bg-[hsl(30_40%_98%)] p-5 text-sm leading-relaxed text-stone-600">
          <p className="font-semibold text-stone-900">Tips for printing QR codes</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed">
            <li>Print at least 3 × 3 cm (about 1.2 inches) so phones can scan it easily.</li>
            <li>Keep good contrast — dark QR on a white or light background.</li>
            <li>
              Table QR codes open the menu with the table number attached (e.g. “Table T01”), so
              you know where the scan came from.
            </li>
            <li>
              You never need to reprint when menu prices change: the QR always points to your
              latest menu.
            </li>
          </ul>
        </div>
      </div>

      {/* Printable sheet */}
      {printing && (
        <div className="hidden min-h-[90vh] flex-col items-center justify-center bg-white p-10 text-center print:flex">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={printing.qrDataUrl}
            alt={`QR code for ${restaurant.name}`}
            className="size-[320px] object-contain"
          />
          <p className="mt-8 font-display text-3xl font-extrabold tracking-tight text-stone-900">
            {restaurant.name}
          </p>
          <p className="mt-2 text-lg font-medium text-stone-600">
            {printing.type === 'table' && printing.tableIdentifier
              ? `Table ${printing.tableIdentifier} · Scan for menu`
              : 'Scan for our menu'}
          </p>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-stone-400">
            Powered by MENQUO
          </p>
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">Create a QR code</DialogTitle>
            <DialogDescription>
              Choose a main menu QR or a table-specific QR that opens the menu with the table
              number attached.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitQr} className="space-y-4">
            <div>
              <Label className="mb-2 block">QR code type</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setQrType('menu')}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    qrType === 'menu'
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-warm-border bg-white hover:border-stone-300'
                  }`}
                  aria-pressed={qrType === 'menu'}
                >
                  <p className="text-sm font-semibold text-stone-900">Main menu</p>
                  <p className="mt-0.5 text-xs leading-snug text-stone-500">
                    One code for the entrance or counter
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setQrType('table')}
                  className={`rounded-xl border p-3 text-left transition-all ${
                    qrType === 'table'
                      ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                      : 'border-warm-border bg-white hover:border-stone-300'
                  }`}
                  aria-pressed={qrType === 'table'}
                >
                  <p className="text-sm font-semibold text-stone-900">Table specific</p>
                  <p className="mt-0.5 text-xs leading-snug text-stone-500">
                    Track scans by table number
                  </p>
                </button>
              </div>
            </div>

            {qrType === 'table' && (
              <div>
                <Label htmlFor="qr-table" className="mb-1.5 block">
                  Table number or name
                </Label>
                <Input
                  id="qr-table"
                  value={tableName}
                  onChange={(event) => setTableName(event.target.value)}
                  placeholder="e.g. 12 or T06"
                  required
                  maxLength={20}
                  autoFocus
                />
                <p className="mt-1.5 text-xs text-stone-500">
                  Letters, numbers and dashes only. Each table needs its own QR code.
                </p>
              </div>
            )}

            <div>
              <Label htmlFor="qr-label" className="mb-1.5 block">
                Label <span className="font-normal text-stone-400">(optional)</span>
              </Label>
              <Input
                id="qr-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder={
                  qrType === 'table' ? 'e.g. Table 12 · Window side' : 'e.g. Entrance standee'
                }
                maxLength={100}
              />
            </div>

            <DialogFooter className="gap-2 sm:gap-2">
              <Button
                type="button"
                variant="outline"
                className="rounded-full"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="submit" className="rounded-full" disabled={pending}>
                {pending ? 'Generating…' : 'Generate QR code'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
