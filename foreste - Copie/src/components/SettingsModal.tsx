import { useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  Download,
  HardDrive,
  Sparkles,
  Trash2,
  Trees,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { forestAudio } from '../utils/audio';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  totalPlanted: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onPopulateSample: () => void;
  onExportJSON: () => void;
  onImportJSON: (rawJson: string) => { ok: boolean; message: string };
  onResetForest: () => void;
}

export function SettingsModal({
  open,
  onClose,
  totalPlanted,
  soundEnabled,
  onToggleSound,
  onPopulateSample,
  onExportJSON,
  onImportJSON,
  onResetForest,
}: SettingsModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  if (!open) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      const result = onImportJSON(content);
      setFeedback({ kind: result.ok ? 'ok' : 'err', text: result.message });
    };
    reader.onerror = () => {
      setFeedback({ kind: 'err', text: 'Impossible de lire le fichier sélectionné.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#050A12]/72 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="mr-glass rounded-3xl max-w-lg w-full p-6 flex flex-col gap-5 max-h-[88vh] overflow-y-auto forest-scroll animate-float-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#C5A059]">
              My Reality · Forest
            </div>
            <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
              Paramètres & Forêt 100×100
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center text-[#8FA2B7] hover:text-[#F4F1EA] hover:bg-white/10 cursor-pointer"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-medium ${
              feedback.kind === 'ok'
                ? 'bg-emerald-500/18 border border-emerald-400/35 text-emerald-200'
                : 'bg-rose-500/18 border border-rose-400/35 text-rose-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Featured: Peupler un exemple de forêt */}
        <div className="rounded-2xl bg-gradient-to-br from-[#C5A059]/18 to-[#122236]/90 border border-[#C5A059]/40 p-4 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#C5A059]/22 border border-[#C5A059]/45 flex items-center justify-center shrink-0">
              <Trees className="w-5 h-5 text-[#FFE082]" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#F4F1EA]">
                Peupler un exemple de forêt
              </h3>
              <p className="text-xs text-[#B6C4D4] mt-0.5 leading-relaxed">
                Génère un domaine d’exemple sur la carte 100×100 présentant les{' '}
                <strong className="text-[#F4F1EA]">34 espèces d’arbres</strong>, des{' '}
                <strong className="text-[#FFE082]">Spéciaux 20×20</strong>, des chantiers actifs et
                une vaste clairière libre au Sud-Est pour poser vos propres monuments 20×20.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onPopulateSample();
              onClose();
            }}
            className="mr-gold-button w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Peupler un exemple de forêt</span>
          </button>
        </div>

        {/* Persistence & JSON Backup */}
        <div className="rounded-2xl bg-[#0B1522]/85 border border-white/8 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#F4F1EA]">
              <HardDrive className="w-4 h-4 text-[#C5A059]" />
              <span>Persistance locale & Sauvegarde JSON</span>
            </div>
            <span className="text-[10px] text-emerald-300 bg-emerald-500/15 border border-emerald-400/25 px-2 py-0.5 rounded-full">
              Auto-sauvegardé
            </span>
          </div>
          <p className="text-[11px] text-[#8FA2B7] leading-relaxed">
            L’état complet de la grille 100×100 ({totalPlanted} arbres plantés), les niveaux de
            croissance et l’historique des sessions sont enregistrés automatiquement dans votre
            navigateur (<code className="text-[#C5A059]">localStorage</code>).
          </p>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onExportJSON();
                setFeedback({ kind: 'ok', text: 'Sauvegarde JSON téléchargée avec succès.' });
              }}
              className="py-2.5 px-3 rounded-xl bg-white/7 hover:bg-white/12 border border-white/12 text-xs font-medium text-[#F4F1EA] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Exporter JSON</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-2.5 px-3 rounded-xl bg-white/7 hover:bg-white/12 border border-white/12 text-xs font-medium text-[#F4F1EA] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#C5A059]" />
              <span>Importer JSON</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* Audio Preferences */}
        <div className="rounded-2xl bg-[#0B1522]/85 border border-white/8 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#C5A059]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#6E8299]" />
            )}
            <div>
              <div className="text-xs font-semibold text-[#F4F1EA]">
                Carillon de fin de session (Web Audio)
              </div>
              <div className="text-[11px] text-[#8FA2B7]">
                Joue un accord doux lorsque le chronomètre atteint 00:00
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {soundEnabled && (
              <button
                type="button"
                onClick={() => forestAudio.playLevelUp(false)}
                className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-[11px] text-[#D8CFC0] cursor-pointer"
              >
                Tester
              </button>
            )}
            <button
              type="button"
              onClick={onToggleSound}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-[#C5A059]/25 border border-[#C5A059] text-[#FFE8B3]'
                  : 'bg-white/8 border border-white/12 text-[#8FA2B7]'
              }`}
            >
              {soundEnabled ? 'Activé' : 'Muet'}
            </button>
          </div>
        </div>

        {/* Reset Forest */}
        <div className="border-t border-white/10 pt-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2 rounded-xl text-xs text-rose-300/85 hover:text-rose-200 hover:bg-rose-500/12 border border-rose-400/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Réinitialiser la plateforme 100×100</span>
            </button>
          ) : (
            <div className="rounded-xl border border-rose-400/40 bg-rose-950/50 p-3 flex flex-col gap-2.5">
              <div className="flex items-start gap-2 text-xs text-rose-100">
                <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <span>
                  Effacer tous les arbres et remettre le temps de concentration à zéro ? Pensez à
                  exporter votre JSON avant.
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-[#F4F1EA] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetForest();
                    onClose();
                  }}
                  className="py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-semibold text-white cursor-pointer"
                >
                  Tout effacer
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
