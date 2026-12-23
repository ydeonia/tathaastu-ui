import { useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ActionRow, Button, Checkbox, Chip, contrast, FollowButton, GlassCard, GlassPage, IconButton, LinkCard, palette, Stats, Switch, Tabs, tokens } from '../web/src/index';

const Icon = ({ d, size = 20 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const I = {
  plus: 'M12 5v14M5 12h14', chat: 'M20 15a3 3 0 0 1-3 3H9l-5 3V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z', pin: 'M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  share: 'M12 15V4M8 7.500L12 3.500l4 4M5 12v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6', bell: 'M6 16V11a6 6 0 1 1 12 0v5l1.500 2h-15zM10 21h4', heart: 'M12 20s-8-4.800-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.200 12 20 12 20z',
  people: 'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14.500a6.500 6.500 0 0 1 3.500 5.500', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',
  shield: 'M12 3l7.500 3v5.500c0 4.500-3 8-7.500 9.500-4.500-1.500-7.500-5-7.500-9.500V6z', calendar: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM4 10h16M8 3v4M16 3v4', info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8v.01',
};

function Section({ title, about, children }: { title: string; about: string; children: ReactNode }) {
  return <section className="sc-sec"><h2>{title}</h2><p>{about}</p>{children}</section>;
}

function App() {
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  const [accent, setAccent] = useState<string>(tokens.accents.saffron);
  const [follow, setFollow] = useState(false);
  const [saved, setSaved] = useState(false);
  const [remind, setRemind] = useState(true);
  const [tab, setTab] = useState<'about' | 'timings' | 'events'>('about');
  const [chips, setChips] = useState<string[]>(['Today']);
  const [sw, setSw] = useState(true);
  const [cb, setCb] = useState(true);
  const [busy, setBusy] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => { if (!busy) return; const t = setTimeout(() => setBusy(false), 1600); return () => clearTimeout(t); }, [busy]);
  // The brand saffron has its own hand-picked pairs in the tokens; any other colour is worked out.
  const own = accent !== tokens.accents.saffron;
  const theme = dark ? 'dark' : 'light';
  const p = (own && palette(accent, theme)) || tokens.color[theme];

  return (
    <GlassPage accent={own ? accent : undefined} className="sc-page">
      <div className="sc-in">
        <header className="sc-top">
          <div><h1>Tathaastu UI</h1><p>The glass cards and springy buttons of the Tathaastu website and app. Press them.</p></div>
          <GlassCard className="sc-set">
            <span role="radiogroup" aria-label="Accent colour" style={{ display: 'flex' }}>
              {Object.entries(tokens.accents).map(([name, c]) => <button key={name} type="button" role="radio" aria-checked={accent === c} aria-label={name} title={name} className="sc-dot" style={{ '--c': c } as object} onClick={() => setAccent(c)}><i /></button>)}
            </span>
            <span style={{ marginLeft: 8 }}>Dark</span><Switch label="Dark mode" checked={dark} onChange={setDark} />
          </GlassCard>
        </header>

        <Section title="Follow" about="It sinks under the finger, then springs back with a tick, a ripple and a burst. Switching it off is quiet, and so is everything for people who ask for less motion.">
          <GlassCard className="sc-pad sc-row">
            <FollowButton on={follow} onToggle={() => setFollow(!follow)} icon={<Icon d={I.plus} size={18} />} />
            <FollowButton on={saved} onToggle={() => setSaved(!saved)} variant="outline" labels={{ off: 'Save', on: 'Saved' }} icon={<Icon d={I.heart} size={18} />} />
            <FollowButton on={remind} onToggle={() => setRemind(!remind)} variant="secondary" labels={{ off: 'Remind me', on: 'Reminder set' }} icon={<Icon d={I.bell} size={18} />} />
          </GlassCard>
        </Section>

        <Section title="Buttons" about="As wide as their words, never stretched across the page. One filled button per group; the others are tinted, outlined or plain text.">
          <GlassCard className="sc-pad sc-row">
            <Button>Book a puja</Button><Button variant="secondary">Ask a question</Button><Button variant="outline">Directions</Button><Button variant="text">See all</Button><Button variant="danger">Remove</Button><Button disabled>Closed</Button>
          </GlassCard>
          <GlassCard className="sc-pad sc-row">
            <Button size="s">Small</Button><Button>Medium</Button><Button size="l">Large</Button>
            <Button loading={busy} onClick={() => setBusy(true)}>{busy ? 'Saving' : 'Save changes'}</Button>
            <IconButton label="Share" icon={<Icon d={I.share} />} /><IconButton label="Remind me" variant="secondary" icon={<Icon d={I.bell} />} /><IconButton label="New post" variant="primary" icon={<Icon d={I.plus} />} />
          </GlassCard>
          <div className="sc-photo sc-gap"><Button variant="photo">On a photo</Button></div>
        </Section>

        <Section title="A page made of them" about="Each action in the row stops growing at 220 px. On a phone, Follow takes its own line and the others put the icon on top.">
          <div className="sc-two">
            <div className="sc-stack">
              <GlassCard className="sc-pad">
                <h3>Shri Example Mandir</h3><p>Old Town, by the river</p>
                <Stats items={[{ icon: <Icon d={I.people} />, value: '1,248', label: 'Followers' }, { icon: <Icon d={I.clock} />, value: '7:00 pm', label: 'Evening aarti' }]} />
                <div style={{ marginTop: 16 }}><ActionRow>
                  <FollowButton on={follow} onToggle={() => setFollow(!follow)} icon={<Icon d={I.plus} size={18} />} />
                  <Button variant="secondary" icon={<Icon d={I.chat} />}>Ask</Button><Button variant="secondary" icon={<Icon d={I.pin} />}>Directions</Button><Button variant="secondary" icon={<Icon d={I.share} />}>Share</Button>
                </ActionRow></div>
              </GlassCard>
              <Tabs label="Temple" value={tab} onChange={setTab} items={[{ key: 'about', label: 'About', icon: <Icon d={I.info} size={18} /> }, { key: 'timings', label: 'Timings', icon: <Icon d={I.clock} size={18} /> }, { key: 'events', label: 'Events', icon: <Icon d={I.calendar} size={18} /> }]} />
              <GlassCard className="sc-pad" role="tabpanel" aria-label={tab}>{{ about: 'A sample temple, so the cards have something to hold.', timings: 'Open 5:00 am to 9:00 pm.', events: 'No events planned.' }[tab]}</GlassCard>
            </div>
            <div className="sc-stack">
              <LinkCard href="#manage" onClick={(e) => e.preventDefault()} icon={<Icon d={I.shield} />} title="Manage this temple" detail="Timings, photos and events" />
              <LinkCard href="#next" onClick={(e) => e.preventDefault()} icon={<Icon d={I.calendar} />} title="Next event" detail="Saturday, 6:30 pm" />
              <GlassCard className="sc-pad">
                <div className="sc-label">Evening reminder<Switch label="Evening reminder" checked={sw} onChange={setSw} /></div>
                <div className="sc-label">Show on my profile<Checkbox label="Show on my profile" checked={cb} onChange={setCb} /></div>
              </GlassCard>
              <div className="sc-row">{['Today', 'Near me', 'Open now'].map((c) => <Chip key={c} on={chips.includes(c)} onClick={() => setChips(chips.includes(c) ? chips.filter((x) => x !== c) : [...chips, c])}>{c}</Chip>)}</div>
            </div>
          </div>
        </Section>

        <Section title="One colour in, readable pairs out" about="Pick another accent at the top. Text on every fill is measured, and the shade is moved until it reaches 4.5 to 1.">
          <div className="sc-swatches">
            {([['Filled', p.primary, p.onPrimary], ['Tinted', p.tonal, p.onTonal], ['Link', tokens.color[theme].surface, p.link]] as const).map(([name, bg, ink]) => <div key={name} className="sc-sw" style={{ background: bg, color: ink }}>{name}<small>{contrast(bg, ink).toFixed(1)} to 1</small></div>)}
          </div>
        </Section>

        <Section title="Use it" about="The same names and numbers in React, plain HTML and Flutter.">
          <GlassCard><pre className="sc-code">{`import { FollowButton, GlassCard, GlassPage } from 'tathaastu-ui';
import 'tathaastu-ui/styles.css';

<GlassPage accent="#3b82f6">
  <GlassCard>
    <FollowButton on={on} onToggle={() => setOn(!on)} />
  </GlassCard>
</GlassPage>`}</pre></GlassCard>
          <GlassCard className="sc-gap"><pre className="sc-code">{`import 'package:tathaastu_ui/tathaastu_ui.dart';

TuGlassPage(
  accent: Colors.blue,
  child: TuGlassCard(
    child: TuFollowButton(on: on, onToggle: () => setState(() => on = !on)),
  ),
)`}</pre></GlassCard>
        </Section>
      </div>
    </GlassPage>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
