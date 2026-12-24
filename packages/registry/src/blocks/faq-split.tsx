import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const questions = [
  {
    question: "Which tools can it read?",
    answer:
      "Postgres, BigQuery, Snowflake, Stripe, and Segment today. Every connection is read-only, and you choose the tables it may look at.",
  },
  {
    question: "How does it decide what is worth writing about?",
    answer:
      "Each metric is compared with its own history, season included. A change makes the brief when it is unlikely to be noise and large enough for someone to act on.",
  },
  {
    question: "Is our data used to train models?",
    answer:
      "No. Your data is read to write your brief and is never used for training. Queries and results are deleted after thirty days.",
  },
  {
    question: "Can I correct it when it is wrong?",
    answer:
      "Yes. Reply to the brief in plain words. The note is attached to that metric and taken into account from the next edition on.",
  },
  {
    question: "What happens when I cancel?",
    answer:
      "You keep every brief as a PDF, connections are revoked the same day, and stored results are deleted within a week.",
  },
];

/** Questions on one side, a person to ask on the other. */
export default function FaqSplit() {
  return (
    <section aria-labelledby="faq-title" className="bg-background py-20 text-foreground sm:py-28">
      <div className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2
            id="faq-title"
            className="text-balance font-semibold text-4xl tracking-tight sm:text-5xl"
          >
            Asked before every first brief
          </h2>
          <p className="mt-5 max-w-sm text-muted-foreground leading-relaxed">
            Something missing? An engineer answers, usually within the hour on weekdays.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <a href="mailto:hello@example.com">Write to us</a>
          </Button>
        </div>

        <Accordion type="single" collapsible defaultValue={questions[0]?.question}>
          {questions.map((item) => (
            <AccordionItem
              key={item.question}
              value={item.question}
              className="first:border-t last:border-b"
            >
              <AccordionTrigger className="items-center py-5 text-base sm:text-lg">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="max-w-prose pb-6 text-base text-muted-foreground leading-relaxed">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
