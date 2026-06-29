import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@r128/build/three.module.js';

// Gradient color palette
const COLORS = {
  deepSpace: '#0a0e27',
  cyan: '#00f0ff',
  electricBlue: '#0080ff',
  vibrantPurple: '#b000ff',
  magenta: '#ff00ff',
  accentOrange: '#ff6b35',
  softWhite: '#f0f0f0',
};

const ParticleScene = ({ scrollProgress }) => {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const particlesRef = useRef([]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0a0e27, 1);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Create particle system
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 800;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorArray = [
      new THREE.Color(COLORS.cyan),
      new THREE.Color(COLORS.electricBlue),
      new THREE.Color(COLORS.vibrantPurple),
      new THREE.Color(COLORS.magenta),
      new THREE.Color(COLORS.accentOrange),
    ];

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      velocities[i * 3] = (Math.random() - 0.5) * 0.1;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.1;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.1;

      const col = colorArray[Math.floor(Math.random() * colorArray.length)];
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
      size: 0.05,
      vertexColors: true,
      sizeAttenuation: true,
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);
    particlesRef.current = { particles, geometry: particleGeometry, velocities };

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      const positions = particleGeometry.attributes.position.array;
      const vel = velocities;

      // Apply scroll-based transformation
      const section = Math.floor(scrollProgress * 4);
      
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] += vel[i * 3];
        positions[i * 3 + 1] += vel[i * 3 + 1];
        positions[i * 3 + 2] += vel[i * 3 + 2];

        // Scroll-based animations
        if (section === 0) {
          // Portal: circular motion
          const angle = Math.atan2(positions[i * 3 + 1], positions[i * 3]);
          const radius = Math.sqrt(positions[i * 3] ** 2 + positions[i * 3 + 1] ** 2);
          positions[i * 3] = Math.cos(angle + scrollProgress * 0.02) * Math.min(radius, 3);
          positions[i * 3 + 1] = Math.sin(angle + scrollProgress * 0.02) * Math.min(radius, 3);
        } else if (section === 1) {
          // Helix: spiral motion
          const t = i / particleCount * Math.PI * 2 + scrollProgress * 0.05;
          positions[i * 3] = Math.cos(t) * 2;
          positions[i * 3 + 1] = (i / particleCount) * 6 - 3 + scrollProgress * 0.5;
          positions[i * 3 + 2] = Math.sin(t) * 2;
        } else if (section === 2) {
          // Wave: undulating motion
          const waveX = (i % 20) / 20 * Math.PI * 2;
          const waveY = scrollProgress * 3;
          positions[i * 3] = Math.cos(waveX) * 3;
          positions[i * 3 + 1] = Math.sin(waveX + waveY) * 3 - 1;
          positions[i * 3 + 2] = (i / particleCount) * 4 - 2;
        } else if (section === 3) {
          // Galaxy: rotating vortex
          const angle = (i / particleCount) * Math.PI * 2 + scrollProgress * 0.02;
          const radius = (i / particleCount) * 4;
          positions[i * 3] = Math.cos(angle) * radius;
          positions[i * 3 + 1] = Math.sin(angle) * radius * 0.5;
          positions[i * 3 + 2] = Math.sin(angle * 2) * radius * 0.3;
        }

        // Wrap around
        if (Math.abs(positions[i * 3]) > 10) positions[i * 3] *= -0.9;
        if (Math.abs(positions[i * 3 + 1]) > 10) positions[i * 3 + 1] *= -0.9;
        if (Math.abs(positions[i * 3 + 2]) > 10) positions[i * 3 + 2] *= -0.9;
      }

      particleGeometry.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      containerRef.current?.removeChild(renderer.domElement);
    };
  }, [scrollProgress]);

  return <div ref={containerRef} style={{ position: 'fixed', top: 0, left: 0, zIndex: -1 }} />;
};

const Navigation = ({ activeSection, setActiveSection }) => (
  <nav style={{
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.5rem 2rem',
    backdropFilter: 'blur(10px)',
    background: 'rgba(10, 14, 39, 0.7)',
    borderBottom: `1px solid ${COLORS.cyan}33`,
  }}>
    <div style={{
      fontSize: '1.5rem',
      fontWeight: 'bold',
      background: `linear-gradient(135deg, ${COLORS.accentOrange}, ${COLORS.cyan})`,
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    }}>
      &lt;A/R&gt;
    </div>

    <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem' }}>
      {['home', 'about', 'skills', 'projects', 'work', 'contact'].map((item) => (
        <a
          key={item}
          href={`#${item}`}
          onClick={(e) => {
            e.preventDefault();
            setActiveSection(item);
            document.getElementById(item)?.scrollIntoView({ behavior: 'smooth' });
          }}
          style={{
            color: activeSection === item ? COLORS.cyan : COLORS.softWhite,
            textDecoration: 'none',
            textTransform: 'capitalize',
            borderBottom: activeSection === item ? `2px solid ${COLORS.accentOrange}` : 'none',
            paddingBottom: '0.5rem',
            transition: 'all 0.3s ease',
          }}
        >
          {item}
        </a>
      ))}
    </div>

    <button style={{
      padding: '0.75rem 1.5rem',
      background: `linear-gradient(135deg, ${COLORS.accentOrange}, ${COLORS.magenta})`,
      border: 'none',
      borderRadius: '50px',
      color: COLORS.deepSpace,
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'transform 0.3s ease',
    }}
    onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
    onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
    >
      Book Demo
    </button>
  </nav>
);

const Section = ({ id, title, subtitle, children }) => (
  <section
    id={id}
    style={{
      minHeight: '100vh',
      padding: '8rem 2rem 4rem',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <div style={{ maxWidth: '1200px', width: '100%' }}>
      {title && (
        <h2 style={{
          fontSize: '3rem',
          background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.magenta})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          marginBottom: '0.5rem',
          textAlign: 'center',
        }}>
          {title}
        </h2>
      )}
      {subtitle && (
        <p style={{
          fontSize: '1.1rem',
          color: COLORS.accentOrange,
          textAlign: 'center',
          marginBottom: '2rem',
        }}>
          {subtitle}
        </p>
      )}
      {children}
    </div>
  </section>
);

const GlassCard = ({ children, style }) => (
  <div style={{
    background: `rgba(255, 255, 255, 0.05)`,
    backdropFilter: 'blur(20px)',
    border: `1px solid rgba(0, 240, 255, 0.2)`,
    borderRadius: '12px',
    padding: '1.5rem',
    ...style,
  }}>
    {children}
  </div>
);

const Portfolio = () => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollPercent = docHeight > 0 ? scrollTop / docHeight : 0;
      setScrollProgress(scrollPercent);

      // Detect active section
      const sections = ['home', 'about', 'skills', 'projects', 'work', 'contact'];
      for (let section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight / 2) {
            setActiveSection(section);
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div style={{ background: COLORS.deepSpace, color: COLORS.softWhite, fontFamily: '"Inter", sans-serif' }}>
      <ParticleScene scrollProgress={scrollProgress} />
      <Navigation activeSection={activeSection} setActiveSection={setActiveSection} />

      {/* Hero Section */}
      <Section id="home" title="Technology Redefined">
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '2rem', color: COLORS.softWhite }}>
            Crafting scalable, secure, and impactful digital experiences powered by AI and full-stack innovation.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button style={{
              padding: '1rem 2rem',
              background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.electricBlue})`,
              border: 'none',
              borderRadius: '50px',
              color: COLORS.deepSpace,
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '1rem',
              transition: 'transform 0.3s ease',
            }}>
              View My Work
            </button>
            <button style={{
              padding: '1rem 2rem',
              background: 'transparent',
              border: `2px solid ${COLORS.accentOrange}`,
              borderRadius: '50px',
              color: COLORS.accentOrange,
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '1rem',
              transition: 'all 0.3s ease',
            }}>
              Get in Touch
            </button>
          </div>
        </div>
      </Section>

      {/* About Section */}
      <Section id="about" title="About Me">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <GlassCard>
            <h3 style={{ color: COLORS.cyan, marginBottom: '1rem' }}>Background</h3>
            <p>
              Data-driven professional currently pursuing B.Tech in Computer Science & Engineering at Dr. B.C. Roy Engineering College, Durgapur. Passionate about turning complex datasets into actionable insights through AI-powered solutions and building scalable user experiences.
            </p>
          </GlassCard>
          <GlassCard>
            <h3 style={{ color: COLORS.vibrantPurple, marginBottom: '1rem' }}>Education</h3>
            <p><strong>Dr. B.C. Roy Engineering College</strong><br/>B.Tech CSE | GPA: 7.2 (2022–Current)</p>
            <p style={{ marginTop: '1rem' }}><strong>D.A.V. Model School</strong><br/>Higher Secondary | 87%</p>
          </GlassCard>
          <GlassCard>
            <h3 style={{ color: COLORS.magenta, marginBottom: '1rem' }}>Philosophy</h3>
            <p>
              I believe technology should empower, not complicate. Every line of code, every interaction, and every design choice should serve one purpose: making people's lives better.
            </p>
          </GlassCard>
        </div>
      </Section>

      {/* Skills Section */}
      <Section id="skills" title="Core Competencies">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
          <GlassCard>
            <h4 style={{ color: COLORS.cyan }}>Languages</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
              {['HTML5', 'CSS', 'JavaScript', 'Python', 'Java', 'SQL'].map(lang => (
                <span key={lang} style={{
                  background: `rgba(0, 240, 255, 0.1)`,
                  border: `1px solid ${COLORS.cyan}`,
                  padding: '0.5rem 1rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                }}>
                  {lang}
                </span>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h4 style={{ color: COLORS.electricBlue }}>Frameworks & Libraries</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
              {['React.js', 'TensorFlow', 'Pandas', 'Scikit-Learn', 'OpenCV', 'Streamlit'].map(tech => (
                <span key={tech} style={{
                  background: `rgba(0, 128, 255, 0.1)`,
                  border: `1px solid ${COLORS.electricBlue}`,
                  padding: '0.5rem 1rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                }}>
                  {tech}
                </span>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h4 style={{ color: COLORS.vibrantPurple }}>Tools & Platforms</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
              {['GCP', 'Docker', 'Git', 'Power BI', 'VS Code', 'Jupyter'].map(tool => (
                <span key={tool} style={{
                  background: `rgba(176, 0, 255, 0.1)`,
                  border: `1px solid ${COLORS.vibrantPurple}`,
                  padding: '0.5rem 1rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                }}>
                  {tool}
                </span>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <h4 style={{ color: COLORS.accentOrange }}>Machine Learning & Data</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
              {['ML Pipeline', 'Data Analysis', 'Computer Vision', 'Sentiment Analysis', 'Clustering'].map(skill => (
                <span key={skill} style={{
                  background: `rgba(255, 107, 53, 0.1)`,
                  border: `1px solid ${COLORS.accentOrange}`,
                  padding: '0.5rem 1rem',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                }}>
                  {skill}
                </span>
              ))}
            </div>
          </GlassCard>
        </div>
      </Section>

      {/* Projects Section */}
      <Section id="projects" title="Featured Projects">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
          <GlassCard style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}>
            <h4 style={{ color: COLORS.cyan }}>Stock Analysis Dashboard</h4>
            <p style={{ fontSize: '0.9rem', color: COLORS.softWhite, marginTop: '0.5rem' }}>
              Real-time stock dashboard with interactive visualizations and VADER sentiment analysis. Built with Streamlit, Yahoo Finance API, and Google Trends integration.
            </p>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['Python', 'Streamlit', 'Plotly', 'Sentiment Analysis'].map(tag => (
                <span key={tag} style={{ fontSize: '0.75rem', color: COLORS.cyan }}>#{tag}</span>
              ))}
            </div>
          </GlassCard>

          <GlassCard style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}>
            <h4 style={{ color: COLORS.electricBlue }}>Sapphire Lands – Real Estate</h4>
            <p style={{ fontSize: '0.9rem', color: COLORS.softWhite, marginTop: '0.5rem' }}>
              Fully responsive real estate platform with dynamic property listings, advanced filtering, and search functionality. Modern UI with React and JavaScript.
            </p>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['React', 'JavaScript', 'Responsive Design'].map(tag => (
                <span key={tag} style={{ fontSize: '0.75rem', color: COLORS.electricBlue }}>#{tag}</span>
              ))}
            </div>
          </GlassCard>

          <GlassCard style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}>
            <h4 style={{ color: COLORS.magenta }}>Customer Churn Prediction</h4>
            <p style={{ fontSize: '0.9rem', color: COLORS.softWhite, marginTop: '0.5rem' }}>
              Streamlit app predicting customer churn and analyzing retention strategies using Scikit-Learn, SHAP, and NLP. Data-driven insights for business retention.
            </p>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['ML', 'Scikit-Learn', 'SHAP', 'NLP'].map(tag => (
                <span key={tag} style={{ fontSize: '0.75rem', color: COLORS.magenta }}>#{tag}</span>
              ))}
            </div>
          </GlassCard>
        </div>
      </Section>

      {/* Work Experience Section */}
      <Section id="work" title="Professional Journey">
        <div style={{ display: 'grid', gap: '2rem', maxWidth: '800px', margin: '0 auto' }}>
          <GlassCard style={{ borderLeft: `4px solid ${COLORS.cyan}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <h4 style={{ color: COLORS.cyan, marginBottom: '0.25rem' }}>Machine Learning Intern</h4>
                <p style={{ color: COLORS.accentOrange, fontSize: '0.9rem' }}>SkillCraft Technology</p>
              </div>
              <span style={{ fontSize: '0.85rem', color: COLORS.softWhite }}>Aug – Sept 2025</span>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.95rem' }}>
              Deployed end-to-end image recognition pipeline using TensorFlow and OpenCV. Developed 95.4% accurate hybrid MobileNetV2-SVM model for 25,000 images with optimized batch processing.
            </p>
          </GlassCard>

          <GlassCard style={{ borderLeft: `4px solid ${COLORS.electricBlue}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <h4 style={{ color: COLORS.electricBlue, marginBottom: '0.25rem' }}>Data Analytics Intern</h4>
                <p style={{ color: COLORS.accentOrange, fontSize: '0.9rem' }}>Future Interns</p>
              </div>
              <span style={{ fontSize: '0.85rem', color: COLORS.softWhite }}>Jul – Aug 2025</span>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.95rem' }}>
              Deployed interactive Power BI dashboards for diverse datasets. Developed sentiment analysis pipeline using TextBlob and NLTK for student feedback analysis.
            </p>
          </GlassCard>

          <GlassCard style={{ borderLeft: `4px solid ${COLORS.vibrantPurple}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div>
                <h4 style={{ color: COLORS.vibrantPurple, marginBottom: '0.25rem' }}>Business Development Intern</h4>
                <p style={{ color: COLORS.accentOrange, fontSize: '0.9rem' }}>Magniit Technologies</p>
              </div>
              <span style={{ fontSize: '0.85rem', color: COLORS.softWhite }}>Sep – Oct 2024</span>
            </div>
            <p style={{ marginTop: '1rem', fontSize: '0.95rem' }}>
              Enriched scraped data by verifying and updating information across websites. Conducted targeted outreach resulting in 12% increase in sales leads through improved customer engagement.
            </p>
          </GlassCard>
        </div>
      </Section>

      {/* Contact Section */}
      <Section id="contact" title="Let's Connect">
        <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <p style={{ fontSize: '1.1rem', marginBottom: '2rem' }}>
            Interested in collaborating? Let's build something extraordinary together.
          </p>
          
          <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3rem' }}>
            <a href="mailto:aryanreddy9090@gmail.com" style={{
              textDecoration: 'none',
              padding: '1rem 2rem',
              background: `linear-gradient(135deg, ${COLORS.cyan}, ${COLORS.electricBlue})`,
              borderRadius: '50px',
              color: COLORS.deepSpace,
              fontWeight: 'bold',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              📧 Email
            </a>

            <a href="https://www.linkedin.com/in/aryan-reddy-73953a260" target="_blank" rel="noopener noreferrer" style={{
              textDecoration: 'none',
              padding: '1rem 2rem',
              background: `linear-gradient(135deg, ${COLORS.accentOrange}, ${COLORS.magenta})`,
              borderRadius: '50px',
              color: COLORS.deepSpace,
              fontWeight: 'bold',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              💼 LinkedIn
            </a>

            <a href="https://github.com/ARYAN15032005" target="_blank" rel="noopener noreferrer" style={{
              textDecoration: 'none',
              padding: '1rem 2rem',
              background: `linear-gradient(135deg, ${COLORS.vibrantPurple}, ${COLORS.magenta})`,
              borderRadius: '50px',
              color: COLORS.deepSpace,
              fontWeight: 'bold',
              transition: 'transform 0.3s ease',
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
            >
              🐙 GitHub
            </a>
          </div>

          <p style={{ fontSize: '0.9rem', color: COLORS.softWhite, marginTop: '2rem' }}>
            Phone: +91-7584914149
          </p>
        </div>
      </Section>

      {/* Footer */}
      <footer style={{
        padding: '2rem',
        textAlign: 'center',
        borderTop: `1px solid ${COLORS.cyan}33`,
        marginTop: '4rem',
      }}>
        <p style={{ color: COLORS.softWhite, fontSize: '0.9rem' }}>
          © 2026 Aryan Reddy. Crafted with AI & creativity.
        </p>
      </footer>
    </div>
  );
};

export default Portfolio;
