import React, { useState } from 'react';
import { ExternalLink, ClipboardList } from 'lucide-react';
import type { PortalFolderItem } from '../utils/portalLogic';

interface FormPhotoCardProps {
  item: PortalFolderItem;
  onRespondClick?: (formId: string) => void;
}

export const FormPhotoCard: React.FC<FormPhotoCardProps> = ({
  item,
  onRespondClick,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const targetUrl = item.formUrl || item.driveUrl;

  return (
    <article className="bg-white border border-[#c5c5d3]/80 rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[#215aba] hover:shadow-[0_12px_28px_-6px_rgba(0,35,111,0.14)]">
      {/* Visual 4:3 Photo Header */}
      <div className="relative aspect-[4/3] w-full bg-gradient-to-br from-[#00236f] via-[#1e3a8a] to-[#0b1c30] overflow-hidden">
        {item.imageSrc && !imgFailed ? (
          <img
            src={item.imageSrc}
            alt={item.imageAlt || item.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-center transition-transform duration-300 ease-out hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/85 p-6">
            <ClipboardList className="w-10 h-10" aria-hidden="true" />
            <span className="font-display text-lg font-bold">
              {item.shortLabel}
            </span>
          </div>
        )}

        {/* Measured contrast scrim for legible overlaid title */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b1c30]/90 via-[#0b1c30]/35 to-transparent"
        />

        {/* Overlay content: quiet text index + title */}
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#dce1ff] tabular-nums">
              {item.orderLabel} · {item.audience} · {item.estimatedTime}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-tight mt-0.5">
              {item.shortLabel}
            </h3>
          </div>
        </div>
      </div>

      {/* Card Body & Primary Action */}
      <div className="p-4 sm:p-5 flex flex-col gap-4 flex-1 justify-between">
        <div className="space-y-3">
          <p className="text-sm text-[#444651] leading-relaxed">
            {item.subtitle}
          </p>
        </div>

        <div className="pt-2">
          <a
            href={targetUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onRespondClick?.(item.id)}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 rounded-xl bg-[#00236f] text-white text-sm font-semibold hover:bg-[#1e3a8a] transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#215aba] focus-visible:outline-offset-2"
          >
            <span>Responder Formulário</span>
            <ExternalLink className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </article>
  );
};
