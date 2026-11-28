import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { SectionHeader } from "./SectionHeader";
import { FAQS } from "./data";

export const FAQ = () => (
  <section id="faq" data-testid="faq-section" className="oz-section">
    <div className="oz-container grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <SectionHeader eyebrow="FAQ" title={<>Questions, <span className="oz-grad-text">answered.</span></>}
        text="Trading involves risk and profits are never guaranteed. Here's what you should know about OZO." />
      <Accordion type="single" collapsible className="space-y-3">
        {FAQS.map((f, i) => (
          <AccordionItem key={f.q} value={`faq-${i}`} data-testid={`faq-item-${i}`} className="oz-card overflow-hidden !border px-5">
            <AccordionTrigger data-testid={`faq-trigger-${i}`} className="min-h-[60px] gap-4 py-4 text-left text-base font-bold hover:no-underline [&>svg]:h-5 [&>svg]:w-5 [&>svg]:text-[#00D68F]">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-[15px] leading-[1.7] text-[#9AA7B7]">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  </section>
);
