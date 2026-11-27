import { Clients } from "./sections/Clients";
import { Contact } from "./sections/Contact";
import { Hero } from "./sections/Hero";
import { Intro } from "./sections/Intro";
import { Numbers } from "./sections/Numbers";
import { PullQuote } from "./sections/PullQuote";
import { Record } from "./sections/Record";
import { Tools } from "./sections/Tools";
import { Work } from "./sections/Work";

export function Home() {
  return (
    <>
      <Hero />
      <Numbers />
      <Intro />
      <PullQuote />
      <Work />
      <Record />
      <Tools />
      <Clients />
      <Contact />
    </>
  );
}
