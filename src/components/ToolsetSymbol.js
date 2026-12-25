import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { ResourceLayout } from './GrowthPages';
import { ToolsetDownload } from './ToolsetLibrary';
import NotFound from './NotFound';
import library from '../lib/toolsets.json';
import { trackEvent } from '../lib/analytics';
import { SYMBOL_ELEMENT_ID, symbolPageData } from '../lib/symbolPage';
import { symbolPath } from '../lib/toolsetSymbols';
import { PIXEL_SIZES, formats, makeDownload, saveDownload } from '../lib/symbolDownloads';
import './ToolsetLibrary.css';
import './ToolsetSymbol.css';

const inches = (points) => (points / 72).toFixed(2);

function Downloads({ page, pack }) {
  const [pixels, setPixels] = useState(1024);
  const [state, setState] = useState({});
  // SVG, DXF and PDF are plain links. The buttons need JavaScript, so they stay disabled until the page can answer them.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const download = async (id, label) => {
    trackEvent('sample_download', { source: 'toolset_symbol', feature: id });
    setState({ busy: id, message: `Making the ${label} file…` });
    try {
      const file = await makeDownload(id, { ...page, pack, toolset: pack.toolset.file }, pixels);
      saveDownload(file);
      setState({ message: `${file.name} is ready. Check your downloads folder.` });
    } catch {
      setState({ message: `The ${label} file could not be made. Check your connection and try again, or use the SVG, DXF or PDF.`, failed: true });
    }
  };
  const button = (id, label, text) => <button type="button" className="symbol-button" disabled={!ready || Boolean(state.busy)} onClick={() => download(id, label)}>{text}</button>;
  return <section className="symbol-downloads" aria-labelledby="symbol-downloads">
    <h2 id="symbol-downloads">Download this symbol</h2>
    <p>Free for commercial use, with no account or email. <a href="/toolsets/#license">Read the license</a>.</p>
    <div className="symbol-all">
      {button('zip', 'ZIP', 'Download all formats (ZIP)')}
      <label>Image size <select value={pixels} onChange={(event) => setPixels(Number(event.target.value))}>
        {PIXEL_SIZES.map((size) => <option key={size} value={size}>{size} px on the long side</option>)}
      </select></label>
    </div>
    <p role="status" className={state.failed ? 'symbol-status symbol-failed' : 'symbol-status'}>{state.message}</p>
    <ul className="symbol-formats">{formats.map(({ id, label, use }) => <li key={id}>
      {page[id]
        ? <a className="symbol-button" href={page[id]} download={`${page.slug}-symbol.${id}`} onClick={() => trackEvent('sample_download', { source: 'toolset_symbol', feature: id })}>{label}</a>
        : button(id, label, label)}
      <span>{use}</span>
    </li>)}</ul>
    <p className="symbol-note">DXF, PDF, EPS and EMF files are drawn at {inches(page.size[0])} × {inches(page.size[1])} in, the size on a printed sheet. Scale the SVG to that size. In model space, scale the DXF by your plot scale. White areas are cut out in the DXF so it works on a dark background.</p>
  </section>;
}

const Card = ({ href, name, svg, children }) => <li>
  <a href={href}><span className="symbol-thumb"><img src={svg} alt="" loading="lazy" width="96" height="64" /></span><strong>{name}</strong></a>
  {children && <p>{children}</p>}
</li>;

export default function ToolsetSymbolPage() {
  const page = symbolPageData(useLocation().pathname);
  const pack = page && library.packs.find(({ slug }) => slug === page.packSlug);
  if (!pack) return <NotFound />;
  const packPath = `/toolsets/${pack.slug}/`;
  const card = ([packSlug, slug, name, svg, difference]) => <Card key={`${packSlug}/${slug}`} href={symbolPath(packSlug, slug)} name={name} svg={svg}>{difference}</Card>;
  return <ResourceLayout title={page.heading} intro={page.answer}
    eyebrow={<><Link to="/toolsets/">Toolset library</Link> / <Link to={packPath}>{pack.title}</Link></>}>
    <div className="symbol-top">
      <figure>
        <img src={page.image.file} width={page.image.width} height={page.image.height} alt={page.image.alt} />
        <figcaption>{page.name}. Original drawing by PolyPDF.</figcaption>
      </figure>
      <Downloads page={page} pack={pack} />
      <div className="symbol-text">
        <section><h2>How to recognize it</h2><p>{page.drawn}</p></section>
        <section><h2>How to use it on a drawing</h2><p>{page.use}</p></section>
        {page.aka.length > 0 && <section><h2>Other names</h2><p>{page.aka.join(', ')}</p></section>}
      </div>
    </div>
    {page.similar.length > 0 && <section className="symbol-list"><h2>Symbols it can be confused with</h2><ul className="symbol-similar">{page.similar.map(card)}</ul></section>}
    <section className="symbol-list"><h2>More {page.category === pack.title ? '' : `${pack.title}: `}{page.category}</h2><ul className="symbol-related">{page.related.map(card)}</ul></section>
    <section className="toolset-help">
      <h2>Get the whole {pack.title} pack</h2>
      <p>This symbol is one of {pack.count} in the pack. <Link to={packPath}>Preview all of them</Link>, or download the set.</p>
      <div className="toolset-downloads">
        <ToolsetDownload {...pack.zip} feature={`${pack.slug}.zip`}>Toolset and SVG files (ZIP)</ToolsetDownload>
      </div>
      <h2>Check it before you issue a drawing</h2>
      <p>Symbols vary by standard, region, and office. This is an original drawing of a common convention. No licensed professional or standards body has reviewed or endorsed it, and it is not drawn to scale. Compare it with your project standards and include a legend.</p>
      <p>To use the PolyPDF toolset, open the Tools panel in PolyPDF {library.minimumAppVersion} or newer and choose <strong>Import Toolset</strong>. This requires <Link to="/buy/?source=toolset_library">PolyPDF Pro</Link>. The other formats do not need PolyPDF.</p>
    </section>
    <script type="application/json" id={SYMBOL_ELEMENT_ID} dangerouslySetInnerHTML={{ __html: JSON.stringify(page).replaceAll('<', '\\u003c') }} />
  </ResourceLayout>;
}
