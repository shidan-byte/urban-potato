/* ════════════════════════════════════════════════════════════
   DANISH RAZA — Scrolling Portfolio Engine
   ════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ═══════════════════════════════════════════════════
  // 1. PARTICLE SYSTEM
  // ═══════════════════════════════════════════════════

  class ParticleField {
    constructor(canvas, opts = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.mouse = { x: -1000, y: -1000 };
      this.count = opts.count || 60;
      this.color = opts.color || 'rgba(59,130,246,';
      this.maxDist = opts.maxDist || 140;
      this.speed = opts.speed || 0.25;
      this.raf = null;
      this.init();
    }

    init() {
      this.resize();
      this.createParticles();
      this.bindEvents();
      this.loop();
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.canvas.width = rect.width * dpr;
      this.canvas.height = rect.height * dpr;
      this.canvas.style.width = rect.width + 'px';
      this.canvas.style.height = rect.height + 'px';
      this.ctx.scale(dpr, dpr);
      this.w = rect.width;
      this.h = rect.height;
    }

    createParticles() {
      this.particles = [];
      for (let i = 0; i < this.count; i++) {
        this.particles.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          vx: (Math.random() - 0.5) * this.speed,
          vy: (Math.random() - 0.5) * this.speed,
          r: Math.random() * 1.5 + 0.5,
          opacity: Math.random() * 0.4 + 0.15,
        });
      }
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.resize();
        this.createParticles();
      });
      this.canvas.parentElement.addEventListener('mousemove', (e) => {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
      });
      this.canvas.parentElement.addEventListener('mouseleave', () => {
        this.mouse.x = -1000;
        this.mouse.y = -1000;
      });
    }

    loop() {
      this.ctx.clearRect(0, 0, this.w, this.h);
      const particles = this.particles;
      const len = particles.length;

      for (let i = 0; i < len; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > this.w) p.vx *= -1;
        if (p.y < 0 || p.y > this.h) p.vy *= -1;

        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        this.ctx.fillStyle = this.color + p.opacity + ')';
        this.ctx.fill();

        // Connect nearby particles
        for (let j = i + 1; j < len; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < this.maxDist) {
            const alpha = (1 - dist / this.maxDist) * 0.12;
            this.ctx.beginPath();
            this.ctx.moveTo(p.x, p.y);
            this.ctx.lineTo(q.x, q.y);
            this.ctx.strokeStyle = this.color + alpha + ')';
            this.ctx.lineWidth = 0.5;
            this.ctx.stroke();
          }
        }

        // Mouse interaction
        const mdx = p.x - this.mouse.x;
        const mdy = p.y - this.mouse.y;
        const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mDist < 150) {
          const alpha = (1 - mDist / 150) * 0.25;
          this.ctx.beginPath();
          this.ctx.moveTo(p.x, p.y);
          this.ctx.lineTo(this.mouse.x, this.mouse.y);
          this.ctx.strokeStyle = 'rgba(34,211,238,' + alpha + ')';
          this.ctx.lineWidth = 0.6;
          this.ctx.stroke();
        }
      }

      this.raf = requestAnimationFrame(() => this.loop());
    }

    destroy() {
      if (this.raf) cancelAnimationFrame(this.raf);
    }
  }

  // Initialize header particles
  const headerParticles = new ParticleField($('#particle-canvas'), {
    count: 50,
    speed: 0.2,
  });

  // ═══════════════════════════════════════════════════
  // 2. SMOOTH NAVIGATION
  // ═══════════════════════════════════════════════════

  $$('.navbar-menu a, .btn-primary, .btn-secondary').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        const target = $(href);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  // Highlight active nav link on scroll
  window.addEventListener('scroll', () => {
    const sections = $$('.section');
    const navLinks = $$('.navbar-menu a');

    let current = '';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (pageYOffset >= sectionTop - 200) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // ═══════════════════════════════════════════════════
  // 3. TERMINAL ENGINE
  // ═══════════════════════════════════════════════════

  const terminalOutput = $('#terminal-output');
  const terminalInput = $('#terminal-input');

  const portfolioData = {
    about: 'Md. Danish Raza | CS & Engineering Student | LPU | CGPA: 8.22 | Passionate about programming, web dev, and AI/ML',
    projects: [
      '01. Smart Medicine Storage System - Arduino, C, IoT, DHT11, RTC, ESP8266',
      '02. College Marketplace - HTML, CSS, JavaScript',
      '03. Student Result Management System - Python, HTML, CSS'
    ],
    skills: {
      programming: ['C', 'C++', 'Python', 'JavaScript'],
      web: ['HTML', 'CSS', 'JavaScript'],
      tools: ['GitHub', 'VS Code'],
      soft: ['Problem-Solving', 'Team Player', 'Communication', 'Adaptability']
    },
    education: [
      'LPU - B.Tech CSE (2nd Year) - CGPA: 8.22',
      'AMU - Intermediate (12th) - 81.2%',
      'Gurukul Public School - Matriculation (10th) - 63%'
    ],
    certificates: [
      'C Programming - freeCodeCamp (2026)',
      'C++ Programming - Cisco Networking Academy (2026)',
      'Training: Responsive Web Design & Programming Fundamentals - freeCodeCamp'
    ],
    contact: {
      email: 'associate.danish@gmail.com',
      mobile: '+91 7091242479',
      linkedin: 'linkedin.com/in/dan-ish-raza',
      github: 'github.com/shidan-byte'
    }
  };

  const commands = {
    help: () => `Available Commands:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
help              Show this help menu
about             About Md. Danish Raza
projects          List all projects
skills            View skills & technologies
education         Academic background
certificates      View certificates
contact           Contact information
search [query]    Search portfolio content
clear             Clear terminal
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,

    about: () => portfolioData.about,

    projects: () => `Projects:
${portfolioData.projects.join('\n')}`,

    skills: () => {
      let output = 'Skills:';
      for (const [category, items] of Object.entries(portfolioData.skills)) {
        output += `\n  ${category.toUpperCase()}: ${items.join(', ')}`;
      }
      return output;
    },

    education: () => `Education Timeline:
${portfolioData.education.join('\n')}`,

    certificates: () => `Certificates & Training:
${portfolioData.certificates.join('\n')}`,

    contact: () => `Contact Information:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Email:     ${portfolioData.contact.email}
Mobile:    ${portfolioData.contact.mobile}
LinkedIn:  ${portfolioData.contact.linkedin}
GitHub:    ${portfolioData.contact.github}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,

    search: (query) => {
      if (!query) return 'Usage: search [query]';
      const q = query.toLowerCase();
      const results = [];

      if (q.includes('project')) results.push(...portfolioData.projects);
      if (q.includes('skill')) results.push(...Object.values(portfolioData.skills).flat());
      if (q.includes('education')) results.push(...portfolioData.education);
      if (q.includes('certificate') || q.includes('training')) results.push(...portfolioData.certificates);
      if (q.includes('contact') || q.includes('email') || q.includes('phone')) results.push(`Email: ${portfolioData.contact.email}`, `Mobile: ${portfolioData.contact.mobile}`);
      if (q.includes('about') || q.includes('danish')) results.push(portfolioData.about);

      if (results.length === 0) return `No results found for "${query}"`;
      return `Search Results for "${query}":\n${results.join('\n')}`;
    },

    clear: () => null
  };

  function printLine(prompt, text, className = 'terminal-text') {
    const line = document.createElement('div');
    line.className = 'terminal-line';
    line.innerHTML = `<span class="terminal-prompt">${prompt}</span><span class="${className}">${text}</span>`;
    terminalOutput.appendChild(line);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  function printOutput(text, className = 'terminal-response') {
    const output = document.createElement('div');
    output.className = className;
    output.textContent = text;
    terminalOutput.appendChild(output);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const fullCmd = terminalInput.value.trim();
      terminalInput.value = '';

      if (!fullCmd) return;

      // Print command
      printLine('danish@portfolio:~$', fullCmd);

      // Parse command
      const [cmd, ...args] = fullCmd.split(' ');
      const query = args.join(' ');

      if (cmd === 'clear') {
        terminalOutput.innerHTML = '';
        return;
      }

      if (commands[cmd]) {
        const result = commands[cmd](query);
        if (result) printOutput(result);
      } else {
        printOutput(`Command not found: "${cmd}". Type 'help' for available commands.`, 'terminal-error');
      }
    }
  });

  // Quick command buttons
  $$('.cmd-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cmd = btn.dataset.cmd;
      terminalInput.value = cmd;
      terminalInput.focus();
    });
  });

})();
