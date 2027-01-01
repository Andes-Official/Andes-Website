import React from "react";
import { FaArrowRight, FaLinkedinIn } from "react-icons/fa";

const REZONNA_FOUNDERS = [
  {
    name: "Shubham Gupta",
    role: "Co-founder & CEO, Rezonna",
    linkedin: "https://www.linkedin.com/in/gshubham533",
  },
  {
    name: "Shlok Sawant",
    role: "Co-founder & CTO, Rezonna",
    linkedin: "https://www.linkedin.com/in/shlok-sawant/",
  },
];

const TechnologyPartner = () => {
  return (
    <section
      aria-labelledby="ai-partner-heading"
      className="bg-[#F6F4EF] border-y border-[#E5E1D8] py-14 sm:py-20 font-sans"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0A6FD8]">
              AI Communications Partner
            </p>
            <h2
              id="ai-partner-heading"
              className="font-display text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold text-[#081B33] tracking-[-0.03em] leading-[1.15] flex flex-wrap items-center gap-x-2.5 gap-y-2"
            >
              <span>AI communications, powered by</span>
              <a
                href="https://rezonna.com/?utm_source=andes&utm_medium=about"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Rezonna (opens in a new tab)"
                className="inline-flex items-center hover:opacity-80 transition-opacity"
              >
                <img
                  src="/media/rezonna-wordmark.png"
                  alt="Rezonna"
                  width={832}
                  height={161}
                  loading="lazy"
                  decoding="async"
                  className="h-[22px] sm:h-[26px] w-auto block translate-y-[1px]"
                  style={{ filter: "brightness(0)" }}
                />
              </a>
            </h2>
            <p className="text-sm sm:text-base text-[#526071] leading-relaxed max-w-xl">
              Shreya, our 24/7 voice and web assistant, runs on Rezonna, a Pune-based omnichannel AI platform helping Andes answer calls, check live orders, and keep customer context intact round the clock.
            </p>
            <div className="pt-1">
              <a
                href="https://rezonna.com/?utm_source=andes&utm_medium=about"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#081B33] hover:text-[#0A6FD8] transition-colors"
              >
                <span>Visit rezonna.com</span>
                <FaArrowRight
                  size={11}
                  className="group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#526071]">
                Built with Rezonna’s co-founders
              </p>
              <div className="divide-y divide-[#E5E1D8] mt-3">
                {REZONNA_FOUNDERS.map((founder) => (
                  <div
                    key={founder.name}
                    className="py-3.5 first:pt-2 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-base font-bold text-[#081B33] leading-tight">
                        {founder.name}
                      </p>
                      <p className="text-xs sm:text-sm text-[#526071] mt-0.5">
                        {founder.role}
                      </p>
                    </div>
                    <a
                      href={founder.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${founder.name} on LinkedIn (opens in a new tab)`}
                      className="w-9 h-9 rounded-full bg-[#F6F4EF] hover:bg-[#0A6FD8] text-[#081B33] hover:text-white flex items-center justify-center shrink-0 transition-colors"
                    >
                      <FaLinkedinIn size={13} aria-hidden="true" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechnologyPartner;
