import type { ParentProps } from 'solid-js';

import Carousel from './ui/Carousel';
import Section from './ui/Section';

export default function MediaRow(props: ParentProps<{ title: string; href?: string }>) {
  return (
    <Section title={props.title} href={props.href}>
      <Carousel label={props.title}>{props.children}</Carousel>
    </Section>
  );
}
