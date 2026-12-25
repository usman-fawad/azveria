import React from 'react';
import { X } from 'lucide-react';
import { SUPPORT_TOPICS } from '../data/catalog';
import { useStore } from '../context/StoreContext';

export const SupportInfoModal: React.FC = () => {
  const { activeSupportTopic, closeSupportTopic } = useStore();

  if (!activeSupportTopic || !SUPPORT_TOPICS[activeSupportTopic]) return null;

  const topic = SUPPORT_TOPICS[activeSupportTopic];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={topic.title}
    >
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px] animate-fade-in"
        onClick={closeSupportTopic}
      />
      <div className="relative bg-white w-full max-w-lg max-h-[88vh] flex flex-col rounded-xl border border-[#EAE5DC] shadow-2xl overflow-hidden z-10 animate-fade-slide-up">
        <div className="px-6 py-5 bg-[#FAF8F3] border-b border-[#EAE5DC] flex items-start justify-between gap-4 shrink-0">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#C5A46D]">
              AZVERIA Client Care
            </p>
            <h2 className="font-serif-luxury text-2xl font-semibold text-[#171717] mt-1">
              {topic.title}
            </h2>
            <p className="text-[13px] text-[#77736D] mt-0.5">{topic.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={closeSupportTopic}
            aria-label="Close information modal"
            className="p-1.5 text-[#171717] hover:text-[#C5A46D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto luxury-scroll">
          {topic.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="text-[13.5px] font-semibold text-[#171717]">
                {section.heading}
              </h3>
              <p className="mt-1.5 text-[13px] text-[#57534E] leading-relaxed whitespace-pre-line">
                {section.body}
              </p>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 bg-[#FAF8F3] border-t border-[#EAE5DC] flex justify-end shrink-0">
          <button
            type="button"
            onClick={closeSupportTopic}
            className="px-6 py-2 bg-[#171717] text-white text-[13px] font-medium rounded-[4px] hover:bg-[#2C2A27] transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
