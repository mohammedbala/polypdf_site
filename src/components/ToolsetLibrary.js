import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ResourceLayout } from './GrowthPages';
import NotFound from './NotFound';
import SampleLink from './SampleLink';
import library from '../lib/toolsets.json';
import { SYMBOLS_ELEMENT_ID, initialSymbols, loadSymbols, searchPacks, symbolPath } from '../lib/toolsetSymbols';
import './ToolsetLibrary.css';

const number = (value) => value.toLocaleString('en-US');
const size = (bytes) => (bytes >= 1e6 ? `${(bytes / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1e3))} KB`);
const groups = [['trade', 'Construction trades'], ['engineering', 'Engineering disciplines']];
export const ToolsetDownload = ({ file, bytes, feature, children }) => (
  <SampleLink className="toolset-download" href={file} source="toolset_library" feature={feature}>
    <span>{children}</span> <small>{size(bytes)}</small>
  </SampleLink>
);

function Instructions({ toolsetCount = 1 }) {
  return <section className="toolset-help" aria-labelledby="toolset-import">
    <h2 id="toolset-import">Add a pack to PolyPDF</h2>
    <ol>
      <li>Download the toolset file. If you chose the ZIP, unzip it first.</li>
      <li>Open a PDF in PolyPDF, then open the Tools panel and choose <strong>Import Toolset</strong>.</li>
      <li>Select the <code>.polypdftools</code> file. {toolsetCount > 1 ? `This pack adds ${toolsetCount} toolsets, so you can collapse the ones you do not need.` : 'The pack appears as its own toolset.'}</li>
    </ol>
    <p>You need PolyPDF {library.minimumAppVersion} or newer with <Link to="/buy/?source=toolset_library">PolyPDF Pro</Link>. The free version cannot import a toolset or place its symbols. Each placed symbol is a group of ordinary markups, so you can recolor it, resize it, or ungroup it and edit one line.</p>
    <h2>Use the SVG files elsewhere</h2>
    <p>The ZIP also holds every symbol as a black SVG with a transparent background. You can open those files in other software that reads SVG. They do not need PolyPDF. For one symbol as DXF, PDF, EPS, EMF, PNG or another format, open its own page from a pack page or the library search.</p>
    <h2 id="license">Free for commercial use</h2>
    <p>Use these symbols free of charge in personal and commercial work, including drawings, CAD files, templates and products you sell or issue to clients. You may edit them, convert them and share them with your project team. Credit is welcome but not required.</p>
    <p>You may not sell or republish them, edited or not, as a symbol library or similar collection. They come without a warranty. <a href="/toolsets/LICENSE.txt">Read the full license</a>.</p>
    <h2>Check the symbols before you issue a drawing</h2>
    <p>Symbols vary by standard, region, and office. These are original drawings of common conventions. No licensed professional or standards body has reviewed or endorsed them, and they are not drawn to scale. Compare each one with your project standards and include a legend.</p>
  </section>;
}

function PackCard({ pack, matches }) {
  return <li>
    <Link to={`/toolsets/${pack.slug}/`}>
      <img src={pack.thumbnail.file} width={pack.thumbnail.width} height={pack.thumbnail.height} alt="" loading="lazy" />
      <h3>{pack.title}</h3>
    </Link>
    <p className="toolset-count">{number(pack.count)} symbols</p>
    {matches.length > 0
      ? <ul className="toolset-matches">
        {matches.slice(0, 5).map(([name, slug]) => <li key={slug}><a href={symbolPath(pack.slug, slug)}>{name}</a></li>)}
        {matches.length > 5 && <li><Link to={`/toolsets/${pack.slug}/`}>{matches.length - 5} more in this pack</Link></li>}
      </ul>
      : <p>{pack.summary}.</p>}
  </li>;
}

export function ToolsetLibraryPage() {
  const [query, setQuery] = useState('');
  const [symbols, setSymbols] = useState(null);
  const [failed, setFailed] = useState(false);
  const prepare = () => {
    if (symbols) return;
    loadSymbols().then((loaded) => { setSymbols(loaded); setFailed(false); }, () => setFailed(true));
  };
  const results = useMemo(() => searchPacks(library.packs, symbols, query), [symbols, query]);
  const searching = query.trim() !== '';
  const status = !searching ? ''
    : !symbols && !failed ? 'Loading symbol names…'
      : `${results.length} ${results.length === 1 ? 'pack matches' : 'packs match'}.${failed ? ' Symbol names could not load, so only pack names were searched.' : ''}`;
  return <ResourceLayout
    eyebrow="Toolset library"
    title="Symbols for your trade, ready to place on a drawing."
    intro={`Download ${number(library.symbolCount)} construction and engineering symbols in ${library.packCount} packs. Import a pack into PolyPDF Pro as an editable toolset, or use the SVG files in other software. No account or email required.`}
  >
    <div className="toolset-search">
      <label htmlFor="toolset-query">Find a pack or a symbol</label>
      <input id="toolset-query" type="search" value={query} placeholder="Gate valve, rain garden, rebar hook" autoComplete="off"
        onFocus={prepare} onChange={(event) => { prepare(); setQuery(event.target.value); }} />
      <p role="status">{status}</p>
    </div>
    {searching && symbols && results.length === 0 && <p>No pack or symbol has that name. Try a shorter word, or <Link to="/feature-requests/">ask for a symbol</Link>.</p>}
    {groups.map(([group, label]) => {
      const shown = results.filter(({ pack }) => pack.group === group);
      return shown.length > 0 && <section key={group} aria-labelledby={`toolsets-${group}`}>
        <h2 className="toolset-group" id={`toolsets-${group}`}>{label}</h2>
        <ul className="toolset-grid">{shown.map(({ pack, matches }) => <PackCard key={pack.slug} pack={pack} matches={matches} />)}</ul>
      </section>;
    })}
    <section className="toolset-help" aria-labelledby="toolset-complete">
      <h2 id="toolset-complete">Get every pack at once</h2>
      <p>One ZIP with all {library.packCount} toolsets and their SVG files. The toolsets need PolyPDF Pro. The SVG files do not need PolyPDF.</p>
      <div className="toolset-downloads"><ToolsetDownload {...library.complete} feature="complete_library">Download the complete library</ToolsetDownload></div>
    </section>
    <Instructions />
    <section className="toolset-help" aria-labelledby="toolset-data">
      <h2 id="toolset-data">For software and AI agents</h2>
      <p>The <a href="/toolsets/catalog.json">library catalog (JSON)</a> lists every pack. Each pack has its own list with every symbol's meaning, other names, page and direct SVG, DXF, PDF and PNG addresses.</p>
    </section>
  </ResourceLayout>;
}

export function ToolsetPackPage() {
  const { slug } = useParams();
  const pack = library.packs.find((candidate) => candidate.slug === slug);
  return pack ? <Pack key={slug} pack={pack} /> : <NotFound />;
}

function Pack({ pack }) {
  const [symbols, setSymbols] = useState(() => initialSymbols(pack.slug));
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (symbols) return undefined;
    let current = true;
    loadSymbols().then((loaded) => current && setSymbols(loaded[pack.slug]), () => current && setFailed(true));
    return () => { current = false; };
  }, [pack.slug, symbols]);
  const sectioned = pack.sheets.length > 1;
  const list = (items) => <ul className="toolset-names">{items.map(([name, slug]) => <li key={slug}><a href={symbolPath(pack.slug, slug)}>{name}</a></li>)}</ul>;
  const inSheet = (title) => symbols?.find(([category]) => category === title)?.[1] || [];
  return <ResourceLayout eyebrow={<Link to="/toolsets/">Toolset library</Link>} title={`${pack.title} symbols`}
    intro={`${pack.summary}. ${number(pack.count)} symbols${sectioned ? ` in ${pack.toolsetCount} toolsets` : ''}, as a PolyPDF toolset and SVG files.`}>
    <div className="toolset-downloads">
      <ToolsetDownload {...pack.toolset} feature={`${pack.slug}.polypdftools`}>Download the toolset</ToolsetDownload>
      <ToolsetDownload {...pack.zip} feature={`${pack.slug}.zip`}>Download the toolset and SVG files (ZIP)</ToolsetDownload>
    </div>
    <p className="toolset-note">The toolset needs <Link to="/buy/?source=toolset_library">PolyPDF Pro</Link>. The SVG files do not need PolyPDF.</p>
    {sectioned && <nav className="toolset-sections" aria-label={`${pack.title} toolsets`}><ul>
      {pack.sheets.map((sheet) => <li key={sheet.id}><a href={`#${sheet.id}`}>{sheet.title} <small>{sheet.count}</small></a></li>)}
    </ul></nav>}
    {pack.sheets.map((sheet, index) => <section className="toolset-sheet" key={sheet.id} id={sheet.id} aria-labelledby={`${sheet.id}-title`}>
      <h2 id={`${sheet.id}-title`}>{sectioned ? sheet.title : 'Every symbol in this pack'}</h2>
      <img src={sheet.preview.file} width={sheet.preview.width} height={sheet.preview.height} loading={index ? 'lazy' : undefined}
        alt={`Preview of all ${sheet.count} ${sheet.title} symbols. The names are listed below.`} />
      {symbols && <details>
        <summary>{sectioned ? `Download one symbol from ${sheet.title}` : 'Download one symbol'}</summary>
        {sectioned ? list(inSheet(sheet.title))
          : symbols.map(([category, items]) => <React.Fragment key={category}><h3>{category}</h3>{list(items)}</React.Fragment>)}
      </details>}
      {failed && !symbols && <p>The list of symbol names could not load. The preview above shows every symbol with its name.</p>}
    </section>)}
    {symbols && <script type="application/json" id={SYMBOLS_ELEMENT_ID} data-slug={pack.slug}
      dangerouslySetInnerHTML={{ __html: JSON.stringify(symbols).replaceAll('<', '\\u003c') }} />}
    <Instructions toolsetCount={pack.toolsetCount} />
  </ResourceLayout>;
}
