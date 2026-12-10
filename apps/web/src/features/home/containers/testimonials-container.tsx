import { Section } from '@/shared/components/ui/section';
import { getLocale, getTranslations } from 'next-intl/server';
import { getTestimonials } from '../api/testimonials';
import { TestimonialQuotes } from '../ui/testimonial-quotes';

export async function TestimonialsContainer() {
  const t = await getTranslations('sections.testimonials');
  const locale = await getLocale();
  const testimonials = await getTestimonials(locale);

  if (testimonials.length === 0) return null;

  const items = testimonials.map(({ id, testimonial, name, role, avatar, url }) => ({
    id,
    testimonial,
    name,
    role,
    avatar,
    url,
  }));

  return (
    <Section id="testimonials" title={t('title')} tone="brand" className="board-island">
      <TestimonialQuotes items={items} />
    </Section>
  );
}
