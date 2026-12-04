import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import ProjectDetailPage, { PROJECT_BODIES } from '../site/src/pages/ProjectDetailPage.jsx';
import { ThemeProvider } from '../site/src/theme/ThemeContext.jsx';
import { THUMBNAIL_PLACEHOLDER } from '../site/src/components/ProjectLayout.jsx';
import { escapeHtml } from '../site/src/utils/html.js';
import { ALL_PROJECTS, PROJECT_METAS, getProjectMedia } from '../site/src/content/index.js';

describe('Project Case Studies and Narratives', () => {
  it('has a narrative body registered for all projects in content index', () => {
    expect(ALL_PROJECTS.length).toBeGreaterThan(0);
    for (const project of ALL_PROJECTS) {
      expect(PROJECT_BODIES[project.slug]).toBeDefined();
    }
  });

  ALL_PROJECTS.forEach((project) => {
    const { slug } = project;
    it(`renders complete detail page for "${slug}"`, () => {
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage
            slug={slug}
            title={project.title}
            summary={project.summary}
            date={project.date}
            organization={project.organization}
            role={project.role}
            tags={project.tags}
            thumbnail={project.thumbnail}
            thumbnailUrl={project.thumbnailUrl}
            base="/"
          />
        </ThemeProvider>
      );

      // Back link
      expect(html).toContain('href="/projects.html"');
      expect(html).toContain('← Back to Portfolio');

      // Title & Meta
      expect(html).toContain(`id="project-title">${escapeHtml(project.title)}</h1>`);
      expect(html).toContain(escapeHtml(project.organization));
      expect(html).toContain(`Role: ${escapeHtml(project.role)}`);

      // Tags
      for (const tag of project.tags) {
        expect(html).toContain(`class="tag">${tag}</span>`);
      }

      // Thumbnail check
      if (project.thumbnail) {
        expect(html).toContain(`src="${getProjectMedia(slug, project.thumbnail)}"`);
      } else {
        expect(html).toContain(THUMBNAIL_PLACEHOLDER);
      }

      // Caption
      expect(html).toContain(`id="project-thumb-caption">${project.summary}</figcaption>`);
    });
  });

  describe('Specific project narratives content checks', () => {
    it('xsrt-rocket-test-bench links to ematch-ignition-module', () => {
      const meta = PROJECT_METAS['xsrt-rocket-test-bench'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain('href="/projects/ematch-ignition-module/index.html"');
      expect(html).toContain('Dual-Channel E-Match Ignition Module');
      expect(html).toContain('Servo-Actuated Ball Valves (SABV)');
    });

    it('ematch-ignition-module has model-viewer, figures, and link to test bench', () => {
      const meta = PROJECT_METAS['ematch-ignition-module'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain('href="/projects/xsrt-rocket-test-bench/index.html"');
      expect(html).toContain(`src="${getProjectMedia('ematch-ignition-module', 'ignition_module.glb')}"`);
      expect(html).toContain(`src="${getProjectMedia('ematch-ignition-module', 'weirdly_hot_mosfet.jpg')}"`);
      expect(html).toContain(`src="${getProjectMedia('ematch-ignition-module', 'oscilloscope_test.jpg')}"`);
      expect(html).toContain(`src="${getProjectMedia('ematch-ignition-module', 'dummy_load_test.jpg')}"`);
      expect(html).toContain('Capacitive Discharge Reservoir');
    });

    it('engineering-internship renders metadata table, figures, and XeLaTeX details', () => {
      const meta = PROJECT_METAS['engineering-internship'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain('Attakawin Paetep');
      expect(html).toContain(`src="${getProjectMedia('engineering-internship', 'debugging.jpg')}"`);
      expect(html).toContain(`src="${getProjectMedia('engineering-internship', 'CAD.png')}"`);
      expect(html).toContain(`src="${getProjectMedia('engineering-internship', 'electrolysis.jpg')}"`);
      expect(html).toContain('The Report Repository');
      expect(html).toContain('\\thaiurl');
    });

    it('fpga-video-player contains responsive YouTube embed and repo tree', () => {
      const meta = PROJECT_METAS['fpga-video-player'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain('src="https://www.youtube.com/embed/p0MyfT0LiCs"');
      expect(html).toContain('https://www.youtube.com/watch?v=p0MyfT0LiCs');
      expect(html).toContain('TopModule.v');
      expect(html).toContain('sd_master.v');
    });

    it('weather-station renders architecture figure and STM32/ESP32 boxes', () => {
      const meta = PROJECT_METAS['weather-station'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain(`src="${getProjectMedia('weather-station', 'rain-gauge.jpg')}"`);
      expect(html).toContain('class="arch-box"');
      expect(html).toContain('ESP32-S3');
    });

    it('sph-simulator renders physics passes and GitHub repository link', () => {
      const meta = PROJECT_METAS['sph-simulator'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain(`src="${getProjectMedia('sph-simulator', 'sph-poster.png')}"`);
      expect(html).toContain(`src="${getProjectMedia('sph-simulator', 'sph.gif')}"`);
      expect(html).toContain('Density pass');
      expect(html).toContain('Force pass');
      expect(html).toContain('Integration pass');
      expect(html).toContain('href="https://github.com/BoonyakornTanrattanakorn/SmoothedParticleHydrodynamics"');
    });

    it('thamroi renders full-stack sections, figures, and technical skills table', () => {
      const meta = PROJECT_METAS['thamroi'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain(`src="${getProjectMedia('thamroi', 'admin-dashboard.gif')}"`);
      expect(html).toContain(`src="${getProjectMedia('thamroi', 'postmanapi.png')}"`);
      expect(html).toContain('Technical Skills Demonstrated');
      expect(html).toContain('Agile / Scrum');
    });

    it('automated-measuring-equipment renders model-viewer and sensor table', () => {
      const meta = PROJECT_METAS['automated-measuring-equipment'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain(`src="${getProjectMedia('automated-measuring-equipment', 'ame.glb')}"`);
      expect(html).toContain('BMI160');
      expect(html).toContain('BMP280');
      expect(html).toContain('INA226');
    });

    it('cursr-iv renders model-viewer, hardware specs, and LINE Today link', () => {
      const meta = PROJECT_METAS['cursr-iv'];
      const html = renderToString(
        <ThemeProvider>
          <ProjectDetailPage {...meta} base="/" />
        </ThemeProvider>
      );
      expect(html).toContain(`src="${getProjectMedia('cursr-iv', 'FC.glb')}"`);
      expect(html).toContain('STM32F4 microcontroller');
      expect(html).toContain('https://today.line.me/th/v3/article/yz9yZz1');
    });
  });
});
