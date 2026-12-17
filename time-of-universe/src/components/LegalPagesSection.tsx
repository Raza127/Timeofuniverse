import React from 'react';
import { ArrowLeft, FileText, Shield } from 'lucide-react';
import { LEGAL_PAGES, LegalPageId } from '../data/legalData';

interface LegalPagesSectionProps {
  activeLegalPage: LegalPageId | null;
  onSelectLegalPage: (id: LegalPageId) => void;
  onCloseLegalPage: () => void;
}

export const LegalPagesSection: React.FC<LegalPagesSectionProps> = ({
  activeLegalPage,
  onSelectLegalPage,
  onCloseLegalPage,
}) => {
  if (!activeLegalPage) return null;

  const page = LEGAL_PAGES.find((p) => p.id === activeLegalPage) ?? LEGAL_PAGES[0];

  return (
    <section
      id={page.id}
      aria-labelledby="legal-page-heading"
      className="py-12 md:py-16 min-h-[70vh]"
    >
      <div className="max-w-5xl mx-auto px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={onCloseLegalPage}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-cyan-300 bg-[#0B1221] hover:bg-slate-800 border border-cyan-500/30 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Observatory
          </button>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1221] border border-slate-800 rounded-lg">
            {LEGAL_PAGES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectLegalPage(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  item.id === page.id
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.navLabel}
              </button>
            ))}
          </div>
        </div>

        <article className="bg-[#0B1221] border border-slate-800 rounded-xl p-7 md:p-10 shadow-xl">
          <header className="pb-6 mb-8 border-b border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400 mb-3">
              <span className="inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" />
                Legal & Compliance Documentation
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span className="text-slate-400">Updated {page.lastUpdated}</span>
            </div>

            <h1
              id="legal-page-heading"
              className="text-3xl md:text-4xl font-display font-semibold text-white tracking-tight text-balance"
            >
              {page.title}
            </h1>
            <p className="text-sm md:text-base text-slate-300 mt-3 leading-relaxed max-w-3xl">
              {page.summary}
            </p>
          </header>

          <div className="space-y-8 max-w-3xl">
            {page.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="text-lg font-semibold text-cyan-200 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                  {sec.heading}
                </h2>
                {sec.body.map((para, idx) => (
                  <p key={idx} className="text-sm md:text-[15px] text-slate-300 leading-relaxed">
                    {para}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
};
