import { useEffect, useState, useCallback } from 'react';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import LeadCampaignBadge from './LeadCampaignBadge';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Loader2, Phone, Mail, MapPin, Globe, Linkedin, Building2, User,
  FileText, Pencil, Archive, StickyNote, PhoneCall, MessageSquare, Calendar as CalIcon,
  CheckCircle2, MapPinned, Send,
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { LeadStatusBadge } from './LeadStatusBadge';
import { LEAD_STATUSES, sourceLabel, leadEmailDisplay, LEAD_EMAIL_MISSING } from './leadConstants';

interface Props {
  open: boolean;
  onClose: () => void;
  leadId: string | null;
  onEdit?: () => void;
  onArchive?: () => void;
  onCreateQuote?: () => void;
}

const ACTIVITY_ICONS: Record<string, any> = {
  note: StickyNote, call: PhoneCall, email: Mail, whatsapp: MessageSquare,
  meeting: CalIcon, status_change: CheckCircle2, task: CheckCircle2, sms: MessageSquare,
};

export default function LeadDetailSheet({ open, onClose, leadId, onEdit, onArchive, onCreateQuote }: Props) {
  const [lead, setLead] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [activities, setActivities] = useState<any[]>([]);
  const [files, setFiles] = useState<{ id: string; file_name: string; mime_type: string | null; url?: string | null | undefined }[]>([]);
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState<'note' | 'call' | 'email' | 'meeting' | 'whatsapp'>('note');
  const [activeTab, setActiveTab] = useState('overview');
  const [replyFrom, setReplyFrom] = useState<'info@kalea.space' | 'gabriel@kalea.space'>('info@kalea.space');
  const [replySubject, setReplySubject] = useState('Re: Richiesta Kalēa®');
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  const load = useCallback(async () => {
    if (!leadId) return;
    setLoading(true);
    const [{ data: l }, { data: acts }] = await Promise.all([
      supabase.from('leads').select('*').eq('id', leadId).maybeSingle(),
      supabase.from('lead_activities' as any).select('*').eq('lead_id', leadId).order('occurred_at', { ascending: false }),
    ]);
    setLead(l);
    setActivities(acts || []);
    const { data: att } = await supabase.from('lead_attachments').select('id, file_name, file_path, mime_type').eq('lead_id', leadId).order('created_at', { ascending: false });
    const paths = (att || []).map((a) => a.file_path);
    const signed = paths.length ? (await supabase.storage.from('lead-attachments').createSignedUrls(paths, 3600)).data ?? [] : [];
    setFiles((att || []).map((a) => ({ ...a, url: signed.find((x) => x.path === a.file_path)?.signedUrl })));
    setLoading(false);
  }, [leadId]);

  useEffect(() => { if (open && leadId) load(); }, [open, leadId, load]);
  useEffect(() => {
    if (open) {
      setActiveTab('overview');
      setReplyBody('');
      setReplySubject('Re: Richiesta Kalēa®');
    }
  }, [open, leadId]);

  const sendEmailReply = async () => {
    if (!leadId || !replyBody.trim() || !replySubject.trim()) return;
    setSendingReply(true);
    try {
      const { error } = await supabase.functions.invoke('lead-reply', {
        body: { leadId, fromAccount: replyFrom, subject: replySubject.trim(), message: replyBody.trim() },
      });
      if (error) {
        const details = error instanceof FunctionsHttpError ? await error.context.text() : error.message;
        throw new Error(details);
      }
      setReplyBody('');
      toast.success('Risposta email inviata e salvata nella conversazione');
      load();
    } catch (err: any) {
      toast.error(err?.message || 'Impossibile inviare la risposta email');
    } finally {
      setSendingReply(false);
    }
  };

  const addActivity = async () => {
    if (!newNote.trim() || !leadId) return;
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase.from('lead_activities' as any).insert({
      lead_id: leadId, user_id: userData.user?.id, type: noteType, description: newNote.trim(),
    });
    if (error) { toast.error(error.message); return; }
    setNewNote('');
    toast.success('Attività registrata');
    load();
    // update last_interaction_at
    await supabase.from('leads').update({ last_interaction_at: new Date().toISOString() }).eq('id', leadId);
  };

  const quickStatus = async (newStatus: string) => {
    if (!lead) return;
    await supabase.from('leads').update({ status: newStatus }).eq('id', lead.id);
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from('lead_activities' as any).insert({
      lead_id: lead.id, user_id: userData.user?.id, type: 'status_change',
      title: `Stato → ${newStatus}`, description: `Da ${lead.status} a ${newStatus}`,
    });
    load();
  };

  const displayName = lead
    ? (lead.contact_type === 'privato'
      ? `${lead.first_name || ''} ${lead.last_name || ''}`.trim() || lead.name
      : lead.company_name || lead.name)
    : '';

  const emailDisplay = leadEmailDisplay(lead?.email);

  const contactAddress = lead
    ? [lead.address, lead.postal_code, lead.city, lead.province].filter(Boolean).join(', ')
    : '';
  const siteAddress = lead
    ? [lead.site_address, lead.site_postal_code, lead.site_city, lead.site_province].filter(Boolean).join(', ')
    : '';

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-3xl overflow-y-auto p-0">
        {loading || !lead ? (
          <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 animate-spin text-[#0F172A]" /></div>
        ) : (
          <>
            {/* header */}
            <div className="sticky top-0 z-20 bg-white border-b border-[#E5E7EB] px-6 py-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-widest text-[#64748B]">
                    <span className="font-mono">{lead.code || '—'}</span>
                    <span>·</span>
                    <span>{sourceLabel(lead.source)}</span>
                  </div>
                  <SheetTitle className="text-[22px] font-semibold text-[#0F172A] mt-1 truncate">{displayName}</SheetTitle>
                  <div className="flex items-center gap-2 mt-2">
                    <LeadStatusBadge status={lead.status} />
                    <LeadCampaignBadge leadId={lead.id} />
                    <Select value={lead.status} onValueChange={quickStatus}>
                      <SelectTrigger className="h-7 w-[160px] text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {LEAD_STATUSES.map((s) => (
                          <SelectItem key={s.value} value={s.value}>
                            <span className="inline-flex items-center gap-2">
                              <span className="w-2 h-2 rounded-full" style={{ background: s.dot }} />{s.label}
                            </span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  {emailDisplay && (
                    <Button size="sm" onClick={() => setActiveTab('timeline')} className="bg-[#0F172A] text-white">
                      <Send className="w-4 h-4 mr-2" />Rispondi
                    </Button>
                  )}
                  <Button size="sm" variant="outline" onClick={onEdit}><Pencil className="w-4 h-4 mr-2" />Modifica</Button>
                  <Button size="sm" variant="outline" onClick={onCreateQuote}><FileText className="w-4 h-4 mr-2" />Preventivo</Button>
                  <Button size="sm" variant="outline" onClick={onArchive}><Archive className="w-4 h-4 mr-2" />Archivia</Button>
                </div>
              </div>
            </div>

            <div className="p-6">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-4">
                  <TabsTrigger value="overview">Panoramica</TabsTrigger>
                  <TabsTrigger value="timeline">Conversazione ({activities.length})</TabsTrigger>
                  <TabsTrigger value="quotes">Preventivi</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Contatto */}
                    <div className="rounded-xl border border-[#E5E7EB] p-4 space-y-3">
                      <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A]">
                        {lead.contact_type === 'privato' ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                        Contatto
                      </div>
                      {lead.company_name && <Row icon={<Building2 className="w-4 h-4" />} label="Ragione sociale" value={lead.company_name} />}
                      {lead.vat_number && <Row label="P.IVA" value={lead.vat_number} />}
                      {(lead.first_name || lead.last_name) && <Row label="Referente" value={`${lead.first_name || ''} ${lead.last_name || ''}`.trim()} />}
                      {lead.profession && <Row label="Professione" value={lead.profession} />}
                      {lead.phone && <Row icon={<Phone className="w-4 h-4" />} value={<a className="text-[#0F172A] hover:underline" href={`tel:${lead.phone}`}>{lead.phone}</a>} />}
                      <Row icon={<Mail className="w-4 h-4" />} value={emailDisplay
                        ? <a className="text-[#0F172A] hover:underline" href={`mailto:${emailDisplay}`}>{emailDisplay}</a>
                        : <span className="text-[#94A3B8]">{LEAD_EMAIL_MISSING}</span>} />
                      {lead.website && <Row icon={<Globe className="w-4 h-4" />} value={<a className="text-[#0F172A] hover:underline truncate" href={lead.website} target="_blank" rel="noreferrer">{lead.website}</a>} />}
                      {lead.linkedin_url && <Row icon={<Linkedin className="w-4 h-4" />} value={<a className="text-[#0F172A] hover:underline truncate" href={lead.linkedin_url} target="_blank" rel="noreferrer">LinkedIn</a>} />}
                      {contactAddress && <Row icon={<MapPin className="w-4 h-4" />} value={contactAddress} />}
                    </div>

                    {/* Progetto */}
                    <div className="rounded-xl border border-[#E5E7EB] p-4 space-y-3">
                      <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A]">
                        <MapPinned className="w-4 h-4" />
                        Progetto & cantiere
                      </div>
                      {lead.project_name && <Row label="Nome progetto" value={lead.project_name} />}
                      {siteAddress && <Row icon={<MapPin className="w-4 h-4" />} value={siteAddress} />}
                      <Row label="Isolamento termico" value={lead.has_thermal_insulation ? 'Sì' : 'No'} />
                      <Row label="Visita showroom" value={lead.visited_showroom ? 'Sì' : 'No'} />
                      {lead.message && (
                        <div className="pt-2 border-t border-[#E5E7EB]">
                          <div className="text-[11px] uppercase tracking-widest text-[#64748B] mb-1">Richiesta</div>
                          <p className="text-[13px] text-[#0F172A] whitespace-pre-wrap">{lead.message}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {lead.notes && (
                    <div className="rounded-xl border border-[#E5E7EB] p-4">
                      <div className="text-[11px] uppercase tracking-widest text-[#64748B] mb-1">Note interne</div>
                      <p className="text-[13px] text-[#0F172A] whitespace-pre-wrap">{lead.notes}</p>
                    </div>
                  )}
                  {files.length > 0 && (
                    <div className="rounded-xl border border-[#E5E7EB] p-4">
                      <div className="text-[11px] uppercase tracking-widest text-[#64748B] mb-2">Allegati ({files.length})</div>
                      <div className="grid grid-cols-2 gap-2">
                        {files.map((f) => (
                          <a key={f.id} href={f.url ?? undefined} target="_blank" rel="noreferrer" className="block rounded-lg border border-[#E5E7EB] overflow-hidden hover:opacity-90">
                            {f.mime_type?.startsWith('image/') && f.url ? <img src={f.url} alt={f.file_name} className="w-full h-28 object-cover" /> : null}
                            <div className="px-2 py-1 text-[12px] text-[#0F172A] truncate">{f.file_name}</div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="timeline" className="space-y-4">
                  {emailDisplay && (
                    <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-[13px] font-semibold text-[#0F172A] flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5" />
                          Rispondi via email a {emailDisplay}
                        </div>
                        <Select value={replyFrom} onValueChange={(v) => setReplyFrom(v as 'info@kalea.space' | 'gabriel@kalea.space')}>
                          <SelectTrigger className="h-8 w-[195px] bg-white text-xs"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="info@kalea.space">Da: info@kalea.space</SelectItem>
                            <SelectItem value="gabriel@kalea.space">Da: gabriel@kalea.space</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Input
                        value={replySubject}
                        onChange={(e) => setReplySubject(e.target.value)}
                        placeholder="Oggetto email"
                        className="bg-white h-9 text-sm"
                      />
                      <Textarea
                        rows={4}
                        value={replyBody}
                        onChange={(e) => setReplyBody(e.target.value)}
                        placeholder="Scrivi qui la risposta al cliente..."
                        className="bg-white text-sm"
                      />
                      <div className="flex justify-end">
                        <Button size="sm" onClick={sendEmailReply} disabled={sendingReply || !replyBody.trim() || !replySubject.trim()} className="bg-[#0F172A]">
                          {sendingReply ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                          {sendingReply ? 'Invio...' : 'Invia email'}
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="rounded-xl border border-[#E5E7EB] p-4 space-y-2">
                    <div className="flex gap-2">
                      <Select value={noteType} onValueChange={(v) => setNoteType(v as any)}>
                        <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="note">📝 Nota</SelectItem>
                          <SelectItem value="call">📞 Chiamata</SelectItem>
                          <SelectItem value="email">✉️ Email</SelectItem>
                          <SelectItem value="whatsapp">💬 WhatsApp</SelectItem>
                          <SelectItem value="meeting">📅 Meeting</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button size="sm" onClick={addActivity} disabled={!newNote.trim()} className="bg-[#0F172A]">Aggiungi</Button>
                    </div>
                    <Textarea rows={3} value={newNote} onChange={(e) => setNewNote(e.target.value)} placeholder="Cos'è successo? (es. chiamato, non risponde, richiamare domani)" />
                  </div>

                  {activities.length === 0 && <p className="text-[13px] text-[#64748B] text-center py-6">Nessuna attività registrata.</p>}

                  <ol className="relative border-l border-[#E5E7EB] ml-3 space-y-4">
                    {activities.map((a) => {
                      const Icon = ACTIVITY_ICONS[a.type] || StickyNote;
                      return (
                        <li key={a.id} className="ml-6">
                          <span className="absolute -left-3 w-6 h-6 rounded-full bg-[#0F172A] text-white flex items-center justify-center">
                            <Icon className="w-3 h-3" />
                          </span>
                          <div className="rounded-lg border border-[#E5E7EB] p-3 bg-white">
                            <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                              <span className="uppercase tracking-wider font-medium flex items-center gap-1.5">
                                {a.type}
                                {a.metadata?.direction === 'inbound' && (
                                  <span className="px-1.5 py-0.5 rounded-[0.25rem] bg-blue-50 text-blue-700 normal-case">Dal cliente</span>
                                )}
                                {a.metadata?.direction === 'outbound' && (
                                  <span className="px-1.5 py-0.5 rounded-[0.25rem] bg-emerald-50 text-emerald-700 normal-case">Inviata</span>
                                )}
                              </span>
                              <span>{format(new Date(a.occurred_at), 'dd MMM yyyy · HH:mm', { locale: it })}</span>
                            </div>
                            {a.title && <div className="text-[14px] font-medium text-[#0F172A] mt-1">{a.title}</div>}
                            {a.description && <div className="text-[13px] text-[#0F172A] mt-1 whitespace-pre-wrap">{a.description}</div>}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </TabsContent>

                <TabsContent value="quotes">
                  <p className="text-[13px] text-[#64748B]">Vai al dettaglio lead per gestire i preventivi collegati.</p>
                </TabsContent>
              </Tabs>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({ icon, label, value }: { icon?: React.ReactNode; label?: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2 text-[13px]">
      {icon && <span className="text-[#64748B] mt-0.5">{icon}</span>}
      <div className="min-w-0 flex-1">
        {label && <div className="text-[11px] uppercase tracking-wider text-[#64748B]">{label}</div>}
        <div className="text-[#0F172A] truncate">{value}</div>
      </div>
    </div>
  );
}
