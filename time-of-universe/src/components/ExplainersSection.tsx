import React, { useState } from 'react';
import { ArrowUpRight, BookOpen, X } from 'lucide-react';
import { COSMIC_ESSAYS, CosmicEssay } from '../data/universeData';

export const ExplainersSection: React.FC = () => {
  const [activeEssay, setActiveEssay] = useState<CosmicEssay | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const leadEssay = COSMIC_ESSAYS[0];
  const secondaryEssays = COSMIC_ESSAYS.slice(1);

  return (
    <section id="explainers" className="py-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-2">
            Cosmic Journal & Reference Guides
          </p>
          <h2 className="text-2xl md:text-3xl font-semibold text-white tracking-tight">
            Deep Dives on Timekeeping, Eclipses & Space
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Lead Feature Essay */}
          <article className="lg:col-span-7 bg-[#0B1221] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
            <div className="aspect-[16/9] bg-slate-950 overflow-hidden">
              {!brokenImages[leadEssay.id] ? (
                <img
                  src={leadEssay.image}
                  alt={leadEssay.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [leadEssay.id]: true }))}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <BookOpen className="w-10 h-10" />
                </div>
              )}
            </div>

            <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                  <span className="font-medium text-cyan-300">{leadEssay.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadEssay.published}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadEssay.readTime}</span>
                </div>
                <h3 className="text-2xl font-display font-semibold text-white leading-snug mb-3">
                  {leadEssay.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{leadEssay.deck}</p>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveEssay(leadEssay)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                >
                  Read Full Explainer
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </article>

          {/* Secondary Essays */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {secondaryEssays.map((essay) => (
              <article
                key={essay.id}
                className="flex-1 bg-[#0B1221] border border-slate-800 rounded-xl overflow-hidden flex flex-col sm:flex-row lg:flex-col"
              >
                <div className="sm:w-44 lg:w-full h-44 bg-slate-950 shrink-0 overflow-hidden">
                  {!brokenImages[essay.id] ? (
                    <img
                      src={essay.image}
                      alt={essay.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [essay.id]: true }))}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400">
                      <BookOpen className="w-8 h-8" />
                    </div>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
                      <span className="font-medium text-cyan-300">{essay.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{essay.readTime}</span>
                    </div>
                    <h3 className="text-lg font-display font-semibold text-white leading-snug mb-2">
                      {essay.title}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                      {essay.deck}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveEssay(essay)}
                    className="mt-4 self-start inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                  >
                    Read Article
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Editorial Reader Modal */}
      {activeEssay && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="essay-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setActiveEssay(null);
            }
          }}
        >
          <div className="bg-[#0B1221] border border-slate-700 rounded-xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl text-slate-100">
            <div className="sticky top-0 bg-[#0B1221]/95 backdrop-blur-sm border-b border-slate-800 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-medium text-cyan-300">{activeEssay.category}</span>
                <span aria-hidden="true">·</span>
                <span>{activeEssay.readTime}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveEssay(null)}
                aria-label="Close article"
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 md:p-8">
              <h2
                id="essay-modal-title"
                className="text-2xl md:text-3xl font-display font-semibold text-white leading-tight mb-3"
              >
                {activeEssay.title}
              </h2>
              <p className="text-base text-slate-300 leading-relaxed mb-6">{activeEssay.deck}</p>

              <figure className="mb-6">
                <div className="aspect-[16/9] rounded-lg overflow-hidden bg-slate-950 border border-slate-800">
                  <img
                    src={activeEssay.image}
                    alt={activeEssay.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="text-xs text-slate-400 italic mt-2">
                  {activeEssay.caption}
                </figcaption>
              </figure>

              <div className="bg-[#070C18] border border-slate-800 rounded-lg p-5 mb-6">
                <p className="text-xs font-mono uppercase tracking-wider text-cyan-400 mb-2.5">
                  Key Takeaways
                </p>
                <ul className="space-y-2 text-sm text-slate-300 list-disc pl-4">
                  {activeEssay.keyTakeaways.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 text-[15px] text-slate-300 leading-[1.75] max-w-prose">
                {activeEssay.paragraphs.map((para, idx) => (
                  <p
                    key={idx}
                    className={
                      idx === 0
                        ? 'first-letter:text-4xl first-letter:font-display first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:leading-none first-letter:text-cyan-300'
                        : undefined
                    }
                  >
                    {para}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
