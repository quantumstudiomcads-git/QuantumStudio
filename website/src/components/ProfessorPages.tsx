import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {betaAccessDestination, getAuthSession} from '../lib/auth-client';
import {BetaAccessApplicationPanel} from './BetaApplicationStatus';
import catalogue from './calculation-catalogue.json';

type Status = 'READY' | 'PARTIAL' | 'PLANNED' | 'EXTERNAL BACKEND REQUIRED';

function StatusLabel({status}: {status: Status}): React.ReactNode {
  const tone = status === 'READY' ? 'ready' : status === 'PARTIAL' ? 'partial' : status === 'PLANNED' ? 'planned' : 'external';
  return <span className={`qs-status qs-status--${tone}`}>{status}</span>;
}

function Section({title, tint = false, children}: {title: string; tint?: boolean; children: React.ReactNode}): React.ReactNode {
  return <section className={`qs-section${tint ? ' qs-section--tint' : ''}`}><div className="container"><h2>{title}</h2>{children}</div></section>;
}

function Intro({eyebrow, title, description}: {eyebrow: string; title: string; description: string}): React.ReactNode {
  return <section className="qs-intro"><div className="container qs-intro__layout"><span className="qs-kicker">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div></section>;
}

function Page({title, description, eyebrow, children}: {title: string; description: string; eyebrow: string; children: React.ReactNode}): React.ReactNode {
  return <Layout title={title} description={description}><main className="qs-page"><Intro eyebrow={eyebrow} title={title} description={description} />{children}</main></Layout>;
}

function Brand(): React.ReactNode {
  const logo = useBaseUrl('img/brand/quantum-studio-v0.1.svg');
  return <div className="qs-intro__brand"><img className="qs-intro__logo" src={logo} alt="Quantum Studio" /><div className="qs-intro__wordmark">Quantum <span>Studio</span></div></div>;
}

function BetaAccessLink({className, children}: {className?: string; children: React.ReactNode}): React.ReactNode {
  const baseUrl = useBaseUrl('/');
  const loginHref = betaAccessDestination(false, baseUrl);
  const navigate = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    void getAuthSession()
      .then(({authenticated}) => window.location.assign(betaAccessDestination(authenticated, baseUrl)))
      .catch(() => window.location.assign(loginHref));
  };

  return <a className={className} href={loginHref} onClick={navigate}>{children}</a>;
}

const calculationGroups = Object.entries(catalogue.public_groups) as [string, {id: string; name: string; status: Status}[]][];
const calculations = calculationGroups.flatMap(([, entries]) => entries);
const betaLicenceCopy = 'Beta access is reviewed manually. Once an approved user authorizes an eligible device in Quantum Studio, the temporary beta licence can be provisioned automatically.';

function StatusSummary(): React.ReactNode {
  return <div className="qs-table-wrap"><table className="qs-table"><thead><tr><th scope="col">Catalogue status</th><th scope="col">Count</th><th scope="col">Meaning in this technical beta</th></tr></thead><tbody>
    <tr><td><StatusLabel status="READY" /></td><td>{calculations.filter((entry) => entry.status === 'READY').length}</td><td>Implemented for the documented scope.</td></tr>
    <tr><td><StatusLabel status="PARTIAL" /></td><td>{calculations.filter((entry) => entry.status === 'PARTIAL').length}</td><td>Available with documented limitations or incomplete workflow coverage.</td></tr>
    <tr><td><StatusLabel status="PLANNED" /></td><td>{calculations.filter((entry) => entry.status === 'PLANNED').length}</td><td>Public scientific intent; not represented as implemented.</td></tr>
    <tr><td><StatusLabel status="EXTERNAL BACKEND REQUIRED" /></td><td>{calculations.filter((entry) => entry.status === 'EXTERNAL BACKEND REQUIRED').length}</td><td>Requires an external backend before completion.</td></tr>
  </tbody></table></div>;
}

function Cards({items}: {items: [string, string][]}): React.ReactNode {
  return <div className="qs-card-grid">
    {items.map(([title, description]) => (
      <article className="qs-card" key={title}>
        <h3>{title}</h3>
        <p>{description}</p>
      </article>
    ))}
  </div>;
}

const workflowBenefits: [string, string][] = [
  ['Easy-to-use visual workspace', 'Build or import structures and prepare calculations through a graphical interface to reduce setup overhead.'],
  ['Connected project workflow', 'Keep structures, settings, calculations, and results together so you can return to an earlier step without rebuilding context.'],
  ['AI assistance for calculation workflows', 'An AI agent is in development to help prepare workflows, guide settings, and explain results.'],
  ['ML-assisted DFT', 'Machine-learning methods are being investigated to accelerate selected DFT workflows.'],
];

function WorkflowBenefits({tint = false}: {tint?: boolean}): React.ReactNode {
  return <Section title="Spend more time exploring ideas" tint={tint}>
    <p>Quantum Studio makes common research steps easier to operate, from setting up a structure to reviewing the results.</p>
    <Cards items={workflowBenefits} />
  </Section>;
}

export function HomePage(): React.ReactNode {
  const description = 'Build atomistic models, prepare density functional theory (DFT) calculations, and explore atomistic and continuum approaches to devices in one visual research workflow.';
  return <Layout title="From atoms to devices" description={description}><main className="qs-page">
    <section className="qs-intro qs-home-intro">
      <div className="container qs-intro__layout">
        <Brand />
        <span className="qs-kicker">Early access</span>
        <h1>From atoms to devices</h1>
        <p>{description}</p>
        <div className="qs-actions">
          <BetaAccessLink className="qs-button qs-button--primary">Request Beta Access</BetaAccessLink>
          <Link className="qs-button" to="/capabilities">Explore Capabilities</Link>
        </div>
      </div>
    </section>
    <Section title="DFT and device simulation">
      <Cards items={[
        ['Atomistic modelling', 'Build or import crystals, surfaces, and layered materials. Set up the atomic structure you want to study.'],
        ['Density functional theory (DFT)', 'Set up supported DFT calculations and explore properties such as band structure and density of states.'],
        ['Atomistic and continuum devices', 'Build atomistic models of devices and interfaces. Continuum device modelling is a development area focused on geometry, materials, and electrostatics.'],
        ['Analyze your results', 'Visualize supported calculated properties and keep results connected to the structure and settings you used.'],
      ]} />
    </Section>
    <Section title="The atomistic workflow" tint>
      <ol className="qs-flow qs-workflow">
        {[
          ['Project', 'Start a project for the material you want to study.'],
          ['Builder', 'Build or import your atomic structure.'],
          ['Calculate', 'Set up a supported calculation for your structure.'],
          ['Analyze', 'Explore and independently validate your calculated results.'],
        ].map(([title, detail]) => <li className="qs-flow__step" key={title}><h3>{title}</h3><p>{detail}</p></li>)}
      </ol>
    </Section>
    <WorkflowBenefits />
    <Section title="Explore the calculation catalogue" tint>
      <p>Browse calculation types and check what each workflow supports.</p>
      <div className="qs-quiet-links">
        <Link to="/capabilities">Browse calculations by category</Link>
        <Link to="/documentation">Read public documentation</Link>
      </div>
    </Section>
  </main></Layout>;
}

export function CapabilitiesPage(): React.ReactNode {
  return <Page title="Capabilities" eyebrow="Calculation catalogue" description="Explore calculation types in Quantum Studio and see which workflows are ready, partial, planned, or require an external backend.">
    <Section title="Browse by category">
      <div className="qs-calculation-groups">
        {calculationGroups.map(([category, entries]) => (
          <details className="qs-calculation-group" key={category}>
            <summary>{category} <span>({entries.length})</span></summary>
            <ul>
              {entries.map(({id, name, status}) => (
                <li key={id}><span>{name}</span><StatusLabel status={status} /></li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </Section>
    <Section title="Calculation readiness" tint>
      <p>The catalogue lists {calculations.length} public calculation intents. Ready workflows are limited to their documented scope. Review the relevant reference before choosing a workflow.</p>
      <StatusSummary />
      <div className="qs-quiet-links"><Link to="/calculations">Read calculation references</Link></div>
    </Section>
  </Page>;
}

export function CalculationsPage(): React.ReactNode {
  const entries: Array<{name: string; category: string; status: Status; detail: React.ReactNode}> = [
    {name: 'Band structure', category: 'Electronic structure', status: 'READY', detail: <Link to="/docs/calculations/band-structure">Electronic dispersion along an ordered reciprocal-space path</Link>},
    {name: 'Density of states', category: 'Electronic structure', status: 'READY', detail: <Link to="/docs/calculations/dos">Total electronic state density versus energy</Link>},
    {name: 'Charge density', category: 'Real-space analysis', status: 'READY', detail: <Link to="/docs/calculations/charge-density">Selected real-space field workflow</Link>},
    {name: 'Spin texture', category: 'Electronic structure', status: 'PARTIAL', detail: <Link to="/docs/calculations/spin-texture">Documented partial workflow</Link>},
    {name: 'Exchange parameters', category: 'Magnetic properties', status: 'PLANNED', detail: <Link to="/docs/calculations/exchange-parameters">Planned public intent</Link>},
  ];
  return <Page title="Calculation Catalogue" eyebrow={`${calculations.length} public calculation intents`} description="The public catalogue distinguishes scientific intent from the private execution dependency graph that may be needed to fulfil a request.">
    <Section title="Catalogue summary"><StatusSummary /></Section>
    <Section title="Selected documented references" tint><div className="qs-table-wrap"><table className="qs-table"><thead><tr><th scope="col">Calculation</th><th scope="col">Category</th><th scope="col">Readiness</th><th scope="col">Public reference</th></tr></thead><tbody>{entries.map((entry) => <tr key={entry.name}><td>{entry.name}</td><td>{entry.category}</td><td><StatusLabel status={entry.status} /></td><td>{entry.detail}</td></tr>)}</tbody></table></div></Section>
    <Section title="Reading the catalogue"><div className="qs-note"><strong>Readiness is not a universal scientific-results guarantee.</strong><p>Review the applicable reference and independently validate any scientific result for the material system, parameters, and research question at hand.</p></div></Section>
  </Page>;
}

const researchAreas: [string, string][] = [
  ["Biosensors", "Study how molecules interact with sensing surfaces. Explore adsorption, charge transfer, and changes in electronic properties that could inform sensor design."],
  ["Materials discovery", "Screen candidate materials by comparing their structures, stability, band gaps, and other calculated properties before selecting candidates for experiments."],
  ["Nanoelectronics and device design", "Explore how materials, interfaces, and device geometry affect electronic behaviour using atomistic and continuum approaches."],
  ["Photonics and optoelectronics", "Investigate optical absorption and electronic transitions to assess candidate materials for photodetectors, light emitters, and other optical devices."],
  ["Two-dimensional materials and interfaces", "Build layered structures and heterostructures to study how stacking, strain, and interfaces influence material properties."],
  ["Vibrational and thermal properties", "Use phonon calculations to investigate lattice dynamics, structural stability, and thermal behaviour."],
  ["Semiconductors and optoelectronic materials", "Compare electronic and optical properties to explore materials for solar cells, LEDs, photodetectors, and related technologies."],
  ["Energy storage and conversion", "Investigate candidate materials for batteries, catalysts, and energy conversion by studying structures and calculated properties."],
  ["Surfaces, defects, and catalysis", "Explore how vacancies, substitutions, and surface structures can influence material behaviour and catalytic activity."],
  ["Magnetic materials", "Study magnetic moments, spin-dependent properties, and candidate materials for spin-based technologies."],
];

export function ApplicationsPage(): React.ReactNode {
  return <Page title="Applications" eyebrow="Research workflows" description="Explore how Quantum Studio brings structures, electronic properties, and device ideas into one approachable research workflow.">
    <Section title="Explore by research area">
      <p>These examples include research directions that depend on partial or planned capabilities. Check calculation readiness for your workflow before starting an evaluation.</p>
      <Cards items={researchAreas} />
      <div className="qs-actions"><Link className="qs-button" to="/capabilities">Explore calculations</Link></div>
    </Section>
    <WorkflowBenefits tint />
  </Page>;
}

export function ResourcesPage(): React.ReactNode {
  return <Page title="Resources" eyebrow="Public learning materials" description="Public resources cover capabilities, selected tutorials, verification boundaries, and project format without exposing the subscriber manual.">
    <Section title="Public resources"><dl className="qs-definition-list"><dt><Link to="/documentation">Documentation overview</Link></dt><dd>High-level workflow material, public references, and the documentation boundary.</dd><dt><Link to="/docs/tutorials/silicon-scf">Silicon SCF tutorial</Link></dt><dd>A selected public tutorial.</dd><dt><Link to="/docs/reference/project-format">Project format</Link></dt><dd>Public reference material for the project format.</dd><dt><Link to="/technical-preview">Technical preview</Link></dt><dd>Packaging evidence, staging status, and controlled-beta limitations.</dd></dl></Section>
  </Page>;
}

export function DocumentationPage(): React.ReactNode {
  return <Page title="Documentation Overview" eyebrow="Public documentation" description="High-level guidance, selected tutorials, capability explanations, and public verification summaries are available without exposing the complete subscriber manual.">
    <Section title="Available public documentation"><div className="qs-columns"><article><h3><Link to="/docs/getting-started/installation">Getting started</Link></h3><p>Installation and first-project orientation.</p></article><article><h3><Link to="/docs/builder/overview">Builder overview</Link></h3><p>Structure-building concepts and supported workflows.</p></article><article><h3><Link to="/calculations">Calculation references</Link></h3><p>Selected public definitions and readiness context.</p></article><article><h3><Link to="/docs/troubleshooting">Troubleshooting</Link></h3><p>The single canonical troubleshooting route.</p></article></div></Section>
    <Section title="Subscriber manual" tint><div className="qs-note"><strong>Controlled access.</strong><p>The complete paid/subscriber manual is not included in this public build. Subscriber authentication and deployment are not yet operational, so the site does not simulate access.</p></div></Section>
  </Page>;
}

export function TechnicalPreviewPage(): React.ReactNode {
  return <Page title="Technical Preview" eyebrow="Release engineering / controlled beta" description="Release engineering evidence for Quantum Studio 0.2.0 and its controlled beta.">
    <Section title="0.2.0 release evidence"><div className="qs-table-wrap"><table className="qs-table"><thead><tr><th scope="col">Item</th><th scope="col">Status</th><th scope="col">Evidence or boundary</th></tr></thead><tbody><tr><td>Channel</td><td>Controlled technical beta</td><td>Access remains approval-based.</td></tr><tr><td>Windows</td><td>Validated packaging</td><td>Application build and GUI-only installer lifecycle validated; Engine Pack not included; production N → N+1 upgrade not yet proven.</td></tr><tr><td>Linux x86_64</td><td>Staging AppImage</td><td>Genuine staging build from <code>a9b7a078ad30fc744fd2aba3ef384d01e2c72a82</code>; not a public production release.</td></tr><tr><td>Linux checksum</td><td>SHA-256</td><td><code>B31AE6E5A62876B4CD8AE0E3C37F5C9940D7776DAEE3888FB884D8BD4801C2FB</code></td></tr><tr><td>Updater</td><td>Signing-ready infrastructure</td><td>Separate update and licence trust domains exist; production signing has not been activated.</td></tr><tr><td>Engine Pack</td><td>Not included</td><td>No scientific-engine binaries are bundled or represented as redistributed.</td></tr></tbody></table></div></Section>
    <Section title="Access and known limitations" tint><div className="qs-note"><strong>Access is approval-based.</strong><p>{betaLicenceCopy}</p></div><div className="qs-actions"><BetaAccessLink className="qs-button qs-button--primary">Request Beta Access</BetaAccessLink></div></Section>
  </Page>;
}

export function BetaAccessPage(): React.ReactNode {
  return <Page title="Beta Access" eyebrow="Early access" description="Apply for limited, administrator-reviewed access to Quantum Studio 0.2.0. Approval is manual and any licence is temporary.">
    <Section title="Before you apply"><ul className="qs-list"><li>Engine Pack binaries are not included.</li><li>Scientific results must be independently validated by the research group.</li><li>Information is collected only to administer beta review and temporary licences.</li><li>{betaLicenceCopy}</li></ul></Section>
    <Section title="Application" tint><BetaAccessApplicationPanel /></Section>
  </Page>;
}

export function LicencePage(): React.ReactNode {
  return <Page title="Temporary Licence Information" eyebrow="Approval-based access" description={betaLicenceCopy}>
    <Section title="Licence boundary"><dl className="qs-definition-list"><dt>Manual review</dt><dd>An operator reviews a submitted beta application before approval.</dd><dt>Temporary and scoped</dt><dd>An approved beta licence may define expiry, platform scope, and feature scope.</dd><dt>Revocable</dt><dd>Access may expire or be revoked under the beta terms.</dd></dl></Section>
    <Section title="Device authorization and signing" tint><p>Sign in to Quantum Studio on the device you want to authorize. A private signing service signs the licence. Its signing keys stay in that service.</p></Section>
  </Page>;
}

export function PrivacyPage(): React.ReactNode {
  return <Page title="Privacy Notice" eyebrow="Draft — pending legal review" description="Version 0.1 / effective 20 September 2026. This draft describes the intended privacy-conscious beta process and is not final legal advice.">
    <Section title="Information and purpose"><ul className="qs-list"><li>The beta form requests name, email, institution, country, intended use, operating system, optional academic role, optional evaluation description, and consent choices.</li><li>These fields support manual beta review, temporary-licence administration, and optional communications only where separately consented.</li><li>The form does not request passwords, payment information, government identification, raw hardware serial numbers, project files, scientific datasets, calculation inputs/results, or unrestricted telemetry.</li></ul></Section>
    <Section title="Storage, retention, and requests" tint><p>When deployed, applications are held in a private Cloudflare D1 database and reviewed by authorized operators. The local preview is not a live collection service. The proposed retention period is 90 days for rejected applications and the beta period plus 12 months for approved or licence-related records, pending final legal review. Export and deletion/anonymization requests may be made through the approved contact channel. Personal information is not sold.</p><p>Contact placeholder: <code>beta-access@quantumstudio.example</code>.</p></Section>
  </Page>;
}

export function TermsPage(): React.ReactNode {
  return <Page title="Beta Terms" eyebrow="Draft — pending legal review" description="These draft terms describe the intended controlled technical beta and require counsel review before use.">
    <Section title="Evaluation terms"><ul className="qs-list"><li>Access is evaluation-only, manually reviewed, temporary, and revocable. Licence provisioning requires an eligible device to be authorized after approval.</li><li>Do not redistribute software or share licence files.</li><li>The software is experimental; no scientific-results guarantee is made, and users must independently validate results.</li><li>The Engine Pack is not included. Third-party software remains governed by its own licences.</li><li>Access may expire, terminate, or be revoked. Confidentiality applies only where separately agreed.</li><li>Governing law and final notices remain placeholders for counsel review.</li></ul></Section>
  </Page>;
}

export function ContactPage(): React.ReactNode {
  return <Page title="Research Collaboration" eyebrow="Contact / collaboration" description="Quantum Studio is seeking carefully scoped professor and research-group feedback during the controlled technical beta.">
    <Section title="A focused evaluation conversation"><div className="qs-columns"><article><h3>Research workflow</h3><p>Describe the atomistic or electronic-structure workflow you intend to evaluate.</p></article><article><h3>Platform needs</h3><p>Indicate whether the evaluation is planned for Windows, Linux, or both.</p></article><article><h3>Validation feedback</h3><p>Share reproducibility and usability observations after approval through the controlled beta channel.</p></article></div></Section>
    <Section title="Contact" tint><div className="qs-note"><strong>Controlled beta contact.</strong><p>Email <a href="mailto:quantumstudiomcads@gmail.com">quantumstudiomcads@gmail.com</a> for beta and research collaboration enquiries.</p></div><div className="qs-actions"><BetaAccessLink className="qs-button qs-button--primary">Request Beta Access</BetaAccessLink></div></Section>
  </Page>;
}
