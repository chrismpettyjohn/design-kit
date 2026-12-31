import '../src/styles/index.css';
import {useEffect, useState, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import {
  Accordion,
  AccordionGroup,
  ActionSheet,
  Actions,
  Alert,
  applyTheme,
  Avatar,
  Badge,
  Brand,
  Button,
  Cell,
  Chip,
  Chips,
  confirmAction,
  ConfirmHost,
  Container,
  CountBadge,
  DateCell,
  CopyCell,
  EmptyState,
  Field,
  FilterButton,
  Footer,
  FormSheet,
  GlyphPicker,
  COLOR_NAMES,
  gradient,
  Meta,
  Row,
  Stack,
  Hero,
  Icon,
  IconButton,
  IconTile,
  ListSection,
  LoadCell,
  LogoTile,
  Marquee,
  Menu,
  MenuHeader,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
  MonthCalendar,
  Navbar,
  OptionsMenu,
  PageHead,
  PostList,
  Prose,
  SearchField,
  Section,
  Segmented,
  Sheet,
  SheetHero,
  Spec,
  SpecGrid,
  Stat,
  StatGrid,
  StatusDot,
  SwatchPicker,
  SwipeRow,
  Timeline,
  TimelineItem,
  Toggle,
  WeekStrip,
  type ColorScheme,
  type GradientName,
  type ThemeVariant,
} from '../src';

function Demo(p: {title: string; children: ReactNode}) {
  return (
    <Section heading={p.title}>
      <Stack gap={20}>{p.children}</Stack>
    </Section>
  );
}

function App() {
  const [scheme, setScheme] = useState<ColorScheme>('auto');
  const [variant, setVariant] = useState<ThemeVariant>('app');
  const [sheet, setSheet] = useState(false);
  const [nested, setNested] = useState(false);
  const [actions, setActions] = useState(false);
  const [form, setForm] = useState(false);
  const [range, setRange] = useState<'Day' | 'Week' | 'Month'>('Week');
  const [toggle, setToggle] = useState(true);
  const [day, setDay] = useState(new Date());
  const [swipe, setSwipe] = useState(false);
  const [query, setQuery] = useState('');
  const [color, setColor] = useState<GradientName>('indigo');
  const [glyph, setGlyph] = useState('house');
  const [born, setBorn] = useState('');
  const [picking, setPicking] = useState(false);
  const [checked, setChecked] = useState('Home');

  useEffect(() => applyTheme({variant: 'app'}), []);
  const pickScheme = (s: ColorScheme) => (setScheme(s), applyTheme({scheme: s}));
  const pickVariant = (v: ThemeVariant) => (setVariant(v), applyTheme({variant: v}));

  const posts = [
    {href: '#', title: 'Code was never the job', description: 'What engineering actually is once the typing gets cheap.', date: new Date(2026, 9, 2)},
    {href: '#', title: 'Your feature works. Now break it.', description: 'A short field guide to adversarial testing.', date: new Date(2026, 7, 14)},
  ];
  const brands = ['Nike', 'Apple', 'Mars', 'Walmart', 'Drive', 'ECHA'];
  const dots = (d: Date) => (d.getDate() % 3 === 0 ? ['var(--dk-green)', 'var(--dk-orange)'] : d.getDate() % 5 === 0 ? ['var(--dk-tint)'] : []);

  return (
    <>
      <Navbar tone="tinted" brand={<Brand href="#" mark={<IconTile color="green">{Icon.wave()}</IconTile>} badge={false} name="@ex-operato/design-kit" />}>
        <Menu trigger={t => <MenuTrigger {...t} avatar={<CountBadge label="3 unread" on={<Avatar name="Chris" size={28} />}>3</CountBadge>} label="chris" />}>
          <MenuHeader title="chris" detail="Signed in" />
          <MenuLabel>Collections</MenuLabel>
          {['Home', 'Office'].map(c => (
            <MenuItem key={c} checked={checked === c} onSelect={() => setChecked(c)}>
              {c}
            </MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem href="#">
            Notifications
            <CountBadge label="3 unread">3</CountBadge>
          </MenuItem>
          <MenuItem href="#">Settings</MenuItem>
          <MenuItem danger>Log Out</MenuItem>
        </Menu>
      </Navbar>

      <Container>
        <Hero
          eyebrow="React UI library"
          title="@ex-operato/design-kit"
          actions={
            <>
              <Button variant="ink" size="lg" href="#app">
                App components
              </Button>
              <Button variant="secondary" size="lg" href="#site">
                Site components
              </Button>
            </>
          }
          lede="One design language, extracted from MySnakes and imchris.dev. Grouped lists, sheets and stat tiles for apps, plus heroes, timelines and prose for sites."
        />

        <Demo title="Theme">
          <Row>
            <Segmented label="Color scheme" value={scheme} options={['auto', 'light', 'dark'] as const} onChange={pickScheme} />
            <Segmented label="Variant" value={variant} options={['app', 'site'] as const} onChange={pickVariant} />
          </Row>
        </Demo>

        <Demo title="Buttons">
          <Row>
            <Button>Primary</Button>
            <Button variant="ink">Ink</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="gray">Gray</Button>
            <Button variant="tinted">Tinted</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="plain">Plain</Button>
            <Button disabled>Disabled</Button>
          </Row>
          <Row>
            <Button size="sm">Small</Button>
            <Button size="lg" variant="ink" icon={Icon.download()}>
              Download
            </Button>
            <Button round aria-label="Add">
              {Icon.plus()}
            </Button>
            <IconButton label="More">{Icon.more()}</IconButton>
            <IconButton label="Add" tinted>
              {Icon.plus()}
            </IconButton>
            <IconButton label="Refresh" spinning>
              {Icon.rotate()}
            </IconButton>
          </Row>
          <div style={{maxWidth: '360px'}}>
            <Button block>Continue</Button>
          </div>
        </Demo>

        <Demo title="Badges, chips and status">
          <Row>
            <Badge tone="ok">Online</Badge>
            <Badge tone="warn">Stale</Badge>
            <Badge tone="bad">Offline</Badge>
            <Badge tone="info">New</Badge>
            <Badge>Neutral</Badge>
            <span>
              <StatusDot />
              Live
            </span>
            <span>
              <StatusDot tone="bad" />
              Down
            </span>
            <FilterButton>All Events</FilterButton>
            <FilterButton on clear>
              User: Chris
            </FilterButton>
            <Chip pressed={toggle} onClick={() => setToggle(!toggle)}>
              Toggle chip
            </Chip>
          </Row>
          <Chips items={['TypeScript', 'React', 'Postgres', 'Bun', 'Vite']} />
          <div className="dk-alerts">
            <Alert icon="🔥">The hot side is above its high limit.</Alert>
            <Alert tone="warn" icon={Icon.alert()}>
              No reading for 2 hours.
            </Alert>
            <Alert tone="info">Bridge connected.</Alert>
          </div>
        </Demo>

        <section id="app" />
        <PageHead
          lead={<IconTile color={color}>{Icon.house()}</IconTile>}
          title="Living room"
          sub={
            <>
              <StatusDot />4 snakes · updated 2m ago
            </>
          }
          small
        >
          <Button variant="gray" round aria-label="Add">
            {Icon.plus()}
          </Button>
        </PageHead>

        <StatGrid>
          <Stat icon={Icon.thermostat()} color="var(--dk-orange)" value="91" unit="°" label="Hot side" sub="88 – 92° target" progress={0.62} />
          <Stat icon={Icon.snowflake()} color="var(--dk-cyan)" value="76" unit="°" label="Cool side" sub="Lo 74 · Hi 79" />
          <Stat icon={Icon.droplet()} tone="ok" value="62" unit="%" label="Humidity" sub="In range" />
          <Stat icon={Icon.bulb()} color="var(--dk-yellow)" value="104" unit="°" label="Basking" sub="Too hot" state="alert" onClick={() => setSheet(true)} />
        </StatGrid>

        <div style={{height: '32px'}} />

        <ListSection title="Devices" foot="Tap a row to open it. Swipe the last row left to delete.">
          <Cell lead={<IconTile color="orange">{Icon.thermostat()}</IconTile>} title="Herpstat 4" detail="192.168.1.50" value="Online" chevron onClick={() => setSheet(true)} />
          <Cell lead={<IconTile color="cyan">{Icon.droplet()}</IconTile>} title="Govee H5075" detail="Humidity sensor" value={<span className="dk-tone-warn">2h ago</span>} chevron onClick={() => {}} />
          <Cell lead={<Avatar name="Monty" />} title="Monty" detail="Ball python · Pastel" chevron href="#" />
          <SwipeRow open={swipe} onOpen={setSwipe} onAction={() => setSwipe(false)}>
            <IconTile color="red" round>
              {Icon.bell()}
            </IconTile>
            <span className="dk-cell-body">
              <span className="dk-cell-title">Feeding reminder</span>
              <span className="dk-cell-detail">Every 10 days</span>
            </span>
          </SwipeRow>
        </ListSection>

        <ListSection title="Settings" collapse="demo-settings">
          <Cell title="Notifications" trailing={<Toggle checked={toggle} onChange={setToggle} label="Notifications" />} />
          <Cell label="Name">
            <input placeholder="Monty" />
          </Cell>
          <CopyCell label="Bridge token" value="br_9f3k2m1x" />
          <Cell action onClick={() => setActions(true)}>
            Show action sheet…
          </Cell>
          <Cell action onClick={() => setForm(true)}>
            Show form sheet…
          </Cell>
          <Cell action danger onClick={() => void confirmAction({message: "Delete Monty and its history? This can't be undone.", action: 'Delete'})}>
            Ask to confirm…
          </Cell>
          <DateCell title="Birthday" value={born} open={picking} clearable startView="years" onToggle={setPicking} onChange={setBorn} />
          <Cell
            title="Bridge"
            trailing={
              <OptionsMenu label="Bridge options">
                <MenuItem>View Log</MenuItem>
                <MenuItem danger>Remove</MenuItem>
              </OptionsMenu>
            }
          />
          <LoadCell what="people" error onRetry={() => {}} />
        </ListSection>

        <ListSection title="Climate history">
          <AccordionGroup>
            <Accordion label="Hot side" value="88 – 92°">
              <div style={{padding: '12px 16px'}}>
                <Segmented value={range} options={['Day', 'Week', 'Month'] as const} onChange={setRange} />
              </div>
              <Cell child title="Average" value="90.1°" />
              <Cell child title="Peak" value={<span className="dk-tone-bad">95.4°</span>} />
            </Accordion>
            <Accordion label="Cool side" value="74 – 79°">
              <Cell child title="Average" value="76.0°" />
            </Accordion>
          </AccordionGroup>
        </ListSection>

        <ListSection title="Activity">
          <WeekStrip selected={day} onSelect={setDay} dots={dots} />
          <MonthCalendar selected={day} onSelect={setDay} dots={dots} />
          <Cell title={day.toDateString()} value="2 logs" />
        </ListSection>

        <ListSection title="Pickers">
          <Cell stack>
            <SwatchPicker
              value={color}
              onChange={setColor}
              options={COLOR_NAMES.map(k => ({value: k, color: gradient(k), label: k}))}
            />
            <GlyphPicker
              value={glyph}
              onChange={setGlyph}
              color={gradient(color)}
              options={(['house', 'building', 'monitor', 'shield', 'people', 'plug', 'bell', 'cloud'] as const).map(k => ({value: k, label: k, glyph: Icon[k]}))}
            />
          </Cell>
        </ListSection>

        <EmptyState title="No snakes yet" action={<Button>Add a snake</Button>}>
          Add your first snake to start tracking its climate.
        </EmptyState>

        <section id="site" />
        <Section
          heading="Posts"
          aside={<SearchField value={query} onInput={setQuery} placeholder="Search posts" />}
        >
          <div className="dk-post-scroll">
            <PostList posts={posts.filter(p => p.title.toLowerCase().includes(query.toLowerCase()))} />
          </div>
        </Section>

        <Section style={{textAlign: 'center', padding: '32px 0 40px'}}>
          <Meta as="p">Trusted by teams at</Meta>
          <Marquee items={brands} label="Brands">
            {b => <span>{b}</span>}
          </Marquee>
        </Section>

        <Section heading="Track record" lede="Timeline with logo tiles, bullets and chips." aside={<Button variant="ink" size="lg" icon={Icon.download()}>Download</Button>}>
          <Timeline>
            <TimelineItem logo={<LogoTile initials="WI" background="#0071dc" />} title="Senior Software Engineer" meta="Walmart International · 2024 – now">
              <ul>
                <li>Led checkout migration across 3 markets.</li>
                <li>Cut p95 latency by 40%.</li>
              </ul>
              <Chips items={['TypeScript', 'React', 'Kafka']} />
            </TimelineItem>
            <TimelineItem logo={<LogoTile initials="N" background="#111" />} title="Software Engineer" meta="Nike · 2020 – 2024">
              <p>Built logistics tooling for distribution centers.</p>
            </TimelineItem>
          </Timeline>
        </Section>

        <Section heading="Technical stack" lede="Spec grid with chips.">
          <SpecGrid>
            <Spec term="Frontend" description="Interfaces people enjoy using.">
              <Chips items={['SolidJS', 'React', 'Astro']} />
            </Spec>
            <Spec term="Backend" description="Services that stay up.">
              <Chips items={['NestJS', 'Postgres', 'Redis']} />
            </Spec>
          </SpecGrid>
        </Section>

        <Section heading="Prose">
          <Prose>
            <p>
              Long-form text uses a <a href="#">readable measure</a>, quiet links and <code>inline code</code>.
            </p>
            <blockquote>
              <p>Code was never the job.</p>
            </blockquote>
            <pre>
              <code>bun add @ex-operato/design-kit</code>
            </pre>
          </Prose>
          <Actions>
            <Button variant="secondary">Read on LinkedIn</Button>
          </Actions>
        </Section>

        <Section heading="Form field">
          <Stack className="demo-narrow">
            <Field label="Email" placeholder="you@example.com" />
            <Field label="Outline" outline placeholder="Outline style" />
          </Stack>
        </Section>
      </Container>

      <ConfirmHost />
      <Footer start={`© ${new Date().getFullYear()} @ex-operato/design-kit`} links={[{label: 'GitHub', href: '#'}, {label: 'RSS', href: '#'}]} />

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Basking">
        <SheetHero art={<IconTile color="yellow" size={56} round>{Icon.bulb()}</IconTile>} title="104°" sub="Above the 95° high limit" />
        <ListSection title="Zone">
          <Cell title="Sensor" value="Probe 2" chevron onClick={() => setNested(true)} />
          <Cell title="Alerts" trailing={<Toggle checked={toggle} onChange={setToggle} />} />
        </ListSection>
      </Sheet>
      <Sheet open={nested} onClose={() => setNested(false)} title="Sensor">
        <ListSection>
          {['Probe 1', 'Probe 2', 'Probe 3'].map(s => <Cell key={s} title={s} checked={s === 'Probe 2'} onClick={() => setNested(false)} />)}
        </ListSection>
      </Sheet>
      <ActionSheet
        open={actions}
        onClose={() => setActions(false)}
        title="Monty"
        actions={[{label: 'Edit', run: () => {}}, {label: 'Move to…', run: () => {}}, {label: 'Delete', danger: true, run: () => {}}]}
      />
      <FormSheet open={form} title="New snake" onClose={() => setForm(false)} onSubmit={async () => setForm(false)} foot="Name is required.">
        <Cell label="Name">
          <input name="name" placeholder="Monty" />
        </Cell>
        <Cell label="Species">
          <input name="species" placeholder="Ball python" />
        </Cell>
      </FormSheet>
    </>
  );
}

const root = document.createElement('div');
document.body.append(root);
createRoot(root).render(<App />);
