/** The starting price with WhatsApp and Call buttons, for the first screen of a page. */
export default function QuickPrice({ message, note }: { message: string; note: string }) {
  return (
    <div className="mt-8 font-sans">
      <div className="font-bebas text-gold text-[clamp(2.2rem,7vw,3.4rem)] leading-none tracking-[0.03em]">From ₹4 lakh</div>
      <p className="mt-3 mb-7 text-[0.95rem] text-text">{note}</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
        <a
          href={`https://wa.me/918238220357?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto inline-flex items-center justify-center bg-[#25D366] text-black font-semibold px-8 py-3.5 text-[0.78rem] tracking-[0.12em] uppercase rounded-[2px] hover:brightness-110 transition md:cursor-none"
        >
          WhatsApp for your price
        </a>
        <a
          href="tel:+918238220357"
          className="w-full sm:w-auto inline-flex items-center justify-center border border-gold/40 text-gold font-semibold px-8 py-3.5 text-[0.78rem] tracking-[0.12em] uppercase rounded-[2px] hover:border-gold transition md:cursor-none"
        >
          Call 82382 20357
        </a>
      </div>
    </div>
  );
}
