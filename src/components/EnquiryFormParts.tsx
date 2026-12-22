import { enquiryWhatsAppUrl } from '@/lib/enquiries/submit';

/**
 * What went wrong. When the enquiry itself could not be sent, it also offers a call or a WhatsApp
 * message that already carries what the visitor typed.
 */
export function EnquiryError({
  message,
  offerContact,
  fields,
}: {
  message: string;
  offerContact: boolean;
  fields: Record<string, string>;
}) {
  return (
    <div
      role="alert"
      className="text-red-300 text-[0.85rem] bg-red-950/30 border border-red-500/40 p-3.5 rounded-[2px] leading-relaxed font-sans"
    >
      {message}
      {offerContact && (
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-2.5">
          <a
            href={enquiryWhatsAppUrl(fields)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#25D366] font-medium underline underline-offset-4"
          >
            Send on WhatsApp
          </a>
          <a href="tel:+918238220357" className="text-gold font-medium underline underline-offset-4">
            Call +91 82382 20357
          </a>
        </div>
      )}
    </div>
  );
}

/** A box people never see or reach; scripts that fill in every field give themselves away. */
export function SpamTrap({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div aria-hidden="true" className="absolute w-px h-px overflow-hidden -left-[9999px]">
      <input
        type="text"
        name="extra_note"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
