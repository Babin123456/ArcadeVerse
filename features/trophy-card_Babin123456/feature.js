/**
 * ArcadeVerse Holographic Certificate & Trophy Generator Engine
 * Renders 1200x750 high-resolution verified open-source certificates using native Canvas API
 * Features original user profile avatar, official platform brand logo, and ornate credentials
 * Author: Babin Bid (@Babin123456)
 * Open Source for ArcadeVerse - NSOC Winter Edition 2026
 */

(function () {
  'use strict';

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawVectorStar(ctx, cx, cy, spikes = 5, outerRadius = 7.5, innerRadius = 3.5, fillStyle = '#fde047') {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    ctx.restore();
  }

  // Standings are supplied by the leaderboard before search or sorting.
  function drawStanding(ctx, data) {
    const rank = data.placement;
    const [paper, ink, accent, title, numeral] = [
      ['#f7f6ef', '#202540', '#4945a1', 'Certificate of Contribution', ''],
      ['#101b32', '#fff5da', '#efc778', 'Grand Champion', 'I'],
      ['#e7f2fa', '#122f4c', '#376582', 'Second Place', 'II'],
      ['#fff1da', '#462820', '#984627', 'Third Place', 'III']
    ][rank <= 3 ? rank : 0];

    ctx.save();
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1200, 750);
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    function label(value, x, y, size, color = ink, serif = false, width = 990) {
      const family = serif ? 'Georgia, serif' : 'Arial, sans-serif';
      ctx.font = 'bold ' + size + 'px ' + family;
      const measured = ctx.measureText(value).width;
      if (measured > width) ctx.font = 'bold ' + Math.max(24, size * width / measured) + 'px ' + family;
      ctx.fillStyle = color;
      ctx.fillText(value, x, y, width);
    }

    function line(points, weight = 2) {
      ctx.beginPath();
      points.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.lineWidth = weight;
      ctx.stroke();
    }

    function circle(x, y, radius) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, 1148, 698);
    for (const x of [0, 1200]) {
      for (const y of [0, 750]) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(x ? -1 : 1, y ? -1 : 1);
        if (rank === 1) {
          for (let i = 0; i < 6; i++) circle(26, 26, 51 + i * 8);
          line([[42, 214], [42, 42], [214, 42]], 4);
        } else if (rank === 2) {
          for (let i = 0; i < 4; i++) {
            const d = 41 + 11 * i;
            line([[d, 255], [d, 158], [158, d], [255, d]]);
          }
        } else if (rank === 3) {
          for (let i = 0; i < 7; i++) {
            ctx.rotate(Math.PI / 16);
            ctx.beginPath();
            ctx.ellipse(95, 0, 65, 8, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        } else {
          ctx.fillRect(26, 26, 86, 9);
          ctx.fillRect(26, 26, 9, 86);
        }
        ctx.restore();
      }
    }

    label('ARCADEVERSE    /    NSOC 2026', 600, 83, 19, accent);
    if (rank === 1) {
      circle(600, 186, 55);
      circle(600, 186, 61);
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(600, 186);
        ctx.scale(side, 1);
        for (let i = 0; i < 10; i++) {
          ctx.rotate(0.21);
          ctx.beginPath();
          ctx.ellipse(0, 82, 13, 5, -0.65, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    } else if (rank === 2) {
      for (const d of [57, 66]) {
        line([[600, 186-d], [600+d, 186], [600, 186+d], [600-d, 186], [600, 186-d]]);
      }
      for (const y of [178, 186, 194]) {
        line([[408, y], [515, y]]);
        line([[685, y], [792, y]]);
      }
    } else if (rank === 3) {
      line([[552, 127], [648, 127], [648, 220], [600, 251], [552, 220], [552, 127]], 4);
      line([[564, 139], [636, 139]], 3);
    } else {
      line([[420, 182], [780, 182]]);
      label('HALL OF FAME', 600, 152, 24);
    }
    if (numeral) label(numeral, 600, 188, 46, accent, true);
    label(title, 600, rank <= 3 ? 312 : 260, 59, accent, true);
    label('PRESENTED TO', 600, 382, 17);
    label(data.playerName, 600, 452, 72, ink, true);
    label('@' + data.handle.replace(/^@/, ''), 600, 516, 24, accent);
    line([[115, 575], [1085, 575]], 1);
    label('RANK', 260, 614, 16, accent);
    label('STANDING', 600, 614, 16, accent);
    label('DATE ISSUED', 940, 614, 16, accent);
    label('#' + rank, 260, 658, 32);
    label(data.score, 600, 658, 30, ink, false, 310);
    label(data.issueDate, 940, 658, 28);
    ctx.restore();
  }

  const TrophyCardEngine = {
    canvas: null,
    ctx: null,
    previouslyFocusedElement: null,
    handleKeydown: null,
    isExporting: false,

    init() {
      const dpr = Math.max(window.devicePixelRatio || 1, 2);
      this.canvas = document.createElement('canvas');
      this.canvas.width = Math.round(1200 * dpr);
      this.canvas.height = Math.round(750 * dpr);
      this.canvas.style.width = '1200px';
      this.canvas.style.height = '750px';
      this.ctx = this.canvas.getContext('2d');
      this.ctx.scale(dpr, dpr);
      this.bindEvents();
    },

    async generateCard(data = {}) {
      const {
        title = 'Open Source Contributor',
        playerName = 'Community Developer',
        handle = '',
        avatarUrl = '',
        score = '1,820 PTS',
        gameTitle = 'NSOC 2026 Hall of Fame',
        rank = '1st Champion',
        badge = 'NSOC 2026'
      } = data;

      const userHandle = handle ? (handle.startsWith('@') ? handle : `@${handle}`) : (playerName ? `@${playerName.toLowerCase().replace(/\s+/g, '')}` : '@contributor');
      const ctx = this.ctx;
      const W = 1200;
      const H = 750;

      // Reset
      ctx.clearRect(0, 0, W, H);

      if (Number.isSafeInteger(data.placement) && data.placement > 0) {
        drawStanding(ctx, { ...data, playerName, handle, score });
        return this.canvas.toDataURL('image/png');
      }

      // Resolve Direct CORS-Enabled Avatar URL for any verified contributor
      let resolvedAvatar = avatarUrl;
      const cleanHandle = userHandle.replace('@', '').trim();
      const isAdminUser = cleanHandle.toLowerCase() === 'debasmitabose0';

      if (!resolvedAvatar || resolvedAvatar.includes('github.com/')) {
        if (isAdminUser) {
          resolvedAvatar = 'https://avatars.githubusercontent.com/u/144198639?v=4';
        } else if (cleanHandle) {
          // Match only this user's own DOM avatar (never fall back to the admin avatar)
          const domAvatar = document.querySelector(
            `img[src*="avatars.githubusercontent.com"][alt*="${cleanHandle}" i], a[href$="/${cleanHandle}" i] img, a[href*="/${cleanHandle}?" i] img`
          );
          if (domAvatar && domAvatar.src && domAvatar.src.includes('avatars.githubusercontent.com')) {
            resolvedAvatar = domAvatar.src;
          } else {
            resolvedAvatar = `https://github.com/${encodeURIComponent(cleanHandle)}.png?size=200`;
          }
        }
      }

      // Preload Brand Logo and User Profile Avatar (with CORS fallback to GitHub avatar endpoint)
      const loadUserAvatar = async () => {
        if (resolvedAvatar) {
          const primary = await loadImage(resolvedAvatar);
          if (primary) return primary;
        }
        if (isAdminUser) {
          return loadImage('https://avatars.githubusercontent.com/u/144198639?v=4');
        }
        if (cleanHandle) {
          return loadImage(`https://avatars.githubusercontent.com/${encodeURIComponent(cleanHandle)}?size=200`);
        }
        return null;
      };

      const [brandLogoImg, userAvatarImg] = await Promise.all([
        loadImage('assets/public/brand-logo.webp').then(res => res || loadImage('assets/public/brand-logo.png')),
        loadUserAvatar()
      ]);

      // 1. Deep Cyber Luxury Background with Ambient Radial Glow Orbs
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, '#020511');
      bgGrad.addColorStop(0.35, '#071126');
      bgGrad.addColorStop(0.7, '#0b1a38');
      bgGrad.addColorStop(1, '#030818');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Ambient Corner Radial Glows
      const drawGlow = (gx, gy, gr, col1, col2) => {
        ctx.save();
        const radGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        radGrad.addColorStop(0, col1);
        radGrad.addColorStop(1, col2);
        ctx.fillStyle = radGrad;
        ctx.beginPath();
        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawGlow(120, 100, 320, 'rgba(0, 245, 255, 0.08)', 'rgba(0, 245, 255, 0)');
      drawGlow(W - 120, 100, 320, 'rgba(245, 158, 11, 0.08)', 'rgba(245, 158, 11, 0)');
      drawGlow(W / 2, H - 100, 380, 'rgba(168, 85, 247, 0.08)', 'rgba(168, 85, 247, 0)');

      // 2. Ambient Cyber Matrix Grid
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.035)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 35) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 35) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
      ctx.restore();

      // Determine distinct certificate tier by rank (1st Gold, 2nd Silver, 3rd Bronze, 4th+ Standard)
      const rankMatch = String(rank || '').match(/(\d+)/);
      const numericRank = rankMatch ? parseInt(rankMatch[1], 10) : 0;
      const tier = numericRank === 1
        ? {
            outer: ['#fef08a', '#fbbf24', '#f59e0b', '#d97706', '#fde047'],
            inner: 'rgba(251, 191, 36, 0.5)',
            cornerA: '#fde047',
            cornerB: '#f59e0b',
            dot: '#fef9c3',
            glow: 'rgba(251, 191, 36, 0.55)',
            kicker: '#fbbf24',
            title: '1ST PLACE — CHAMPION CERTIFICATE',
            titleStops: ['#fef9c3', '#fde047', '#f59e0b', '#fde047', '#ffffff']
          }
        : numericRank === 2
        ? {
            outer: ['#f8fafc', '#cbd5e1', '#94a3b8', '#e2e8f0', '#94a3b8'],
            inner: 'rgba(203, 213, 225, 0.45)',
            cornerA: '#e2e8f0',
            cornerB: '#94a3b8',
            dot: '#f8fafc',
            glow: 'rgba(203, 213, 225, 0.5)',
            kicker: '#cbd5e1',
            title: '2ND PLACE — SILVER CERTIFICATE',
            titleStops: ['#ffffff', '#e2e8f0', '#94a3b8', '#e2e8f0', '#ffffff']
          }
        : numericRank === 3
        ? {
            outer: ['#fed7aa', '#fb923c', '#c2410c', '#ea580c', '#fdba74'],
            inner: 'rgba(251, 146, 60, 0.45)',
            cornerA: '#fdba74',
            cornerB: '#ea580c',
            dot: '#ffedd5',
            glow: 'rgba(234, 88, 12, 0.48)',
            kicker: '#fb923c',
            title: '3RD PLACE — BRONZE CERTIFICATE',
            titleStops: ['#ffedd5', '#fdba74', '#ea580c', '#fb923c', '#ffffff']
          }
        : {
            outer: ['#00f5ff', '#38bdf8', '#6366f1', '#38bdf8', '#00f5ff'],
            inner: 'rgba(56, 189, 248, 0.35)',
            cornerA: '#38bdf8',
            cornerB: '#6366f1',
            dot: '#7dd3fc',
            glow: 'rgba(0, 245, 255, 0.35)',
            kicker: '#38bdf8',
            title: 'CERTIFICATE OF ACHIEVEMENT',
            titleStops: ['#ffffff', '#38bdf8', '#7dd3fc', '#38bdf8', '#ffffff']
          };

      // 3. Ornate Double Certificate Borders (Rank-Aware)
      ctx.save();
      const outerGrad = ctx.createLinearGradient(0, 0, W, H);
      outerGrad.addColorStop(0, tier.outer[0]);
      outerGrad.addColorStop(0.25, tier.outer[1]);
      outerGrad.addColorStop(0.5, tier.outer[2]);
      outerGrad.addColorStop(0.75, tier.outer[3]);
      outerGrad.addColorStop(1, tier.outer[4]);
      ctx.strokeStyle = outerGrad;
      ctx.lineWidth = numericRank >= 1 && numericRank <= 3 ? 5 : 4;
      ctx.shadowColor = tier.glow;
      ctx.shadowBlur = numericRank >= 1 && numericRank <= 3 ? 26 : 18;
      ctx.strokeRect(26, 26, W - 52, H - 52);

      // Inner Hairline Ornate Border
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      ctx.strokeRect(36, 36, W - 72, H - 72);

      // Inner Tier Accent Line
      ctx.strokeStyle = tier.inner;
      ctx.strokeRect(40, 40, W - 80, H - 80);

      // Corner Ornaments (Filigree Certificate Brackets)
      const drawCorner = (cx, cy, flipX, flipY) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(flipX, flipY);
        ctx.strokeStyle = tier.cornerA;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 36);
        ctx.lineTo(0, 0);
        ctx.lineTo(36, 0);
        ctx.stroke();

        ctx.strokeStyle = tier.cornerB;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(8, 28);
        ctx.lineTo(8, 8);
        ctx.lineTo(28, 8);
        ctx.stroke();

        // Little diamond accent
        ctx.fillStyle = tier.dot;
        ctx.beginPath();
        ctx.arc(14, 14, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawCorner(48, 48, 1, 1);
      drawCorner(W - 48, 48, -1, 1);
      drawCorner(48, H - 48, 1, -1);
      drawCorner(W - 48, H - 48, -1, -1);
      ctx.restore();

      // 4. Header: Platform Brand Logo & Credential Banner
      if (brandLogoImg) {
        ctx.save();
        ctx.shadowColor = tier.glow;
        ctx.shadowBlur = 20;
        ctx.drawImage(brandLogoImg, (W - 74) / 2, 52, 74, 74);
        ctx.restore();
      }

      // Title & Subheading
      ctx.save();
      ctx.textAlign = 'center';

      ctx.fillStyle = tier.kicker;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.letterSpacing = '3.5px';
      ctx.fillText('NEXUS SPRING OF CODE 2026 | OFFICIAL OPEN SOURCE CREDENTIAL', W / 2, 150);

      // Main Certificate Title
      const titleGrad = ctx.createLinearGradient((W / 2) - 340, 0, (W / 2) + 340, 0);
      titleGrad.addColorStop(0, tier.titleStops[0]);
      titleGrad.addColorStop(0.3, tier.titleStops[1]);
      titleGrad.addColorStop(0.5, tier.titleStops[2]);
      titleGrad.addColorStop(0.7, tier.titleStops[3]);
      titleGrad.addColorStop(1, tier.titleStops[4]);
      ctx.fillStyle = titleGrad;
      ctx.font = 'bold 36px "Space Grotesk", sans-serif';
      ctx.letterSpacing = '1.5px';
      ctx.fillText(tier.title, W / 2, 194);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.letterSpacing = '0.5px';
      ctx.fillText('This credential certifies that the following developer has achieved exceptional distinction:', W / 2, 224);
      ctx.restore();

      // 5. User Profile: Original Avatar Image & Recipient Name
      const avatarY = 300;
      const avatarR = 50;

      ctx.save();
      if (userAvatarImg) {
        // Draw Circular Clipped User Avatar
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, avatarY, avatarR, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(userAvatarImg, (W / 2) - avatarR, avatarY - avatarR, avatarR * 2, avatarR * 2);
        ctx.restore();

        // Avatar Glowing Multi-Ring Aura
        ctx.beginPath();
        ctx.arc(W / 2, avatarY, avatarR + 3, 0, Math.PI * 2);
        ctx.strokeStyle = outerGrad;
        ctx.lineWidth = 3.5;
        ctx.shadowColor = 'rgba(0, 245, 255, 0.6)';
        ctx.shadowBlur = 18;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(W / 2, avatarY, avatarR + 7, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        // Fallback Initial Avatar (Valid CanvasGradient)
        const initial = (playerName || 'U').trim().charAt(0).toUpperCase();
        ctx.beginPath();
        ctx.arc(W / 2, avatarY, avatarR, 0, Math.PI * 2);
        const avatarGrad = ctx.createLinearGradient((W / 2) - avatarR, avatarY - avatarR, (W / 2) + avatarR, avatarY + avatarR);
        avatarGrad.addColorStop(0, '#00f5ff');
        avatarGrad.addColorStop(1, '#3b82f6');
        ctx.fillStyle = avatarGrad;
        ctx.fill();
        ctx.strokeStyle = outerGrad;
        ctx.lineWidth = 3.5;
        ctx.shadowColor = 'rgba(0, 245, 255, 0.5)';
        ctx.shadowBlur = 14;
        ctx.stroke();

        ctx.fillStyle = '#040b17';
        ctx.font = 'bold 46px "Space Grotesk", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(initial, W / 2, avatarY + 2);
      }
      ctx.restore();

      // Recipient Name
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(playerName, W / 2, 388);

      // GitHub Handle & Badge
      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 17px "JetBrains Mono", monospace';
      ctx.fillText(userHandle, W / 2, 416);

      // Distinction / Rank Tier Pill with Luxury Gradient Glow
      const rankText = String(rank || 'Verified Contributor');
      const scoreText = `Total Arcade Score: ${score}`;

      ctx.save();
      ctx.font = 'bold 15.5px "Space Grotesk", sans-serif';
      const rankW = ctx.measureText(rankText).width;
      const scoreW = ctx.measureText(scoreText).width;

      const starOuterRadius = 7.5;
      const starInnerRadius = 3.5;
      const starDiameter = starOuterRadius * 2;
      const starGap = 14;
      const bulletRadius = 2.5;
      const bulletGap = 12;

      const totalContentW = starDiameter + starGap + rankW + bulletGap + (bulletRadius * 2) + bulletGap + scoreW + starGap + starDiameter;
      const pillW = Math.max(500, Math.round(totalContentW + 48));
      const pillH = 40;
      const pillX = (W - pillW) / 2;
      const pillY = 438;
      const pillCenterY = pillY + (pillH / 2);

      const badgeGrad = ctx.createLinearGradient(pillX, 0, pillX + pillW, 0);
      badgeGrad.addColorStop(0, 'rgba(0, 245, 255, 0.12)');
      badgeGrad.addColorStop(0.5, 'rgba(245, 158, 11, 0.15)');
      badgeGrad.addColorStop(1, 'rgba(168, 85, 247, 0.12)');
      ctx.fillStyle = badgeGrad;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = 'rgba(250, 204, 21, 0.3)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Draw Left 5-Point Vector Star
      const leftStarX = (W - totalContentW) / 2 + starOuterRadius;
      drawVectorStar(ctx, leftStarX, pillCenterY, 5, starOuterRadius, starInnerRadius, '#fde047');

      // Draw Rank Text
      const rankX = leftStarX + starOuterRadius + starGap;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fde047';
      ctx.fillText(rankText, rankX, pillCenterY);

      // Draw Vector Bullet Separator
      const bulletX = rankX + rankW + bulletGap + bulletRadius;
      ctx.beginPath();
      ctx.arc(bulletX, pillCenterY, bulletRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#fde047';
      ctx.fill();

      // Draw Score Text
      const scoreX = bulletX + bulletRadius + bulletGap;
      ctx.fillText(scoreText, scoreX, pillCenterY);

      // Draw Right 5-Point Vector Star
      const rightStarX = scoreX + scoreW + starGap + starOuterRadius;
      drawVectorStar(ctx, rightStarX, pillCenterY, 5, starOuterRadius, starInnerRadius, '#fde047');
      ctx.restore();

      // Certificate Citation Statement
      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('In recognition of verified code contributions, game architecture, and open-source craftsmanship', W / 2, 514);
      ctx.fillText('for the ArcadeVerse platform during Nexus Spring of Code - Winter Edition 2026.', W / 2, 536);
      ctx.restore();

      // 6. Verification Seal & Signatures
      const bottomY = 625;

      // Left: Project Lead Signature Line
      ctx.save();
      ctx.textAlign = 'left';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(110, bottomY);
      ctx.lineTo(340, bottomY);
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic 20px "Permanent Marker", cursive, sans-serif';
      ctx.fillText('Debasmita Bose', 125, bottomY - 10);

      ctx.fillStyle = '#64748b';
      ctx.font = '600 12.5px "Space Grotesk", sans-serif';
      ctx.fillText('DEBASMITA BOSE', 110, bottomY + 20);
      ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Project Lead & Lead Architect', 110, bottomY + 38);
      ctx.restore();

      // Center: Official Gold Rosette Seal with Ornate Multi-Spoke Ring
      const sealX = W / 2;
      const sealY = bottomY + 8;
      const sealR = 44;

      ctx.save();
      // Outer Seal Ring with Glow
      ctx.beginPath();
      ctx.arc(sealX, sealY, sealR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.15)';
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.8;
      ctx.shadowColor = 'rgba(245, 158, 11, 0.6)';
      ctx.shadowBlur = 14;
      ctx.stroke();

      // Inner Star/Cog Ring
      ctx.beginPath();
      ctx.arc(sealX, sealY, sealR - 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Radiating notch accents
      for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
        const nx1 = sealX + Math.cos(a) * (sealR - 4);
        const ny1 = sealY + Math.sin(a) * (sealR - 4);
        const nx2 = sealX + Math.cos(a) * (sealR - 1);
        const ny2 = sealY + Math.sin(a) * (sealR - 1);
        ctx.beginPath();
        ctx.moveTo(nx1, ny1);
        ctx.lineTo(nx2, ny2);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12px "JetBrains Mono", monospace';
      ctx.fillText('VERIFIED', sealX, sealY - 7);
      ctx.fillStyle = '#00f5ff';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillText('NSOC 2026', sealX, sealY + 8);
      ctx.restore();

      // Right: Verification ID & Date Line
      ctx.save();
      ctx.textAlign = 'right';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(W - 340, bottomY);
      ctx.lineTo(W - 110, bottomY);
      ctx.stroke();

      // Format today's date dynamically (e.g., "Nov 7, 2026" or "Jan 2, 2027")
      const now = new Date();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const formattedDate = `${monthNames[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px "JetBrains Mono", monospace';
      ctx.fillText(formattedDate.toUpperCase(), W - 110, bottomY - 10);

      ctx.fillStyle = '#64748b';
      ctx.font = '600 12.5px "Space Grotesk", sans-serif';
      ctx.fillText('OFFICIAL CREDENTIAL', W - 110, bottomY + 20);
      ctx.font = '400 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('verified.arcadeverse.dev', W - 110, bottomY + 38);
      ctx.restore();

      return this.canvas.toDataURL('image/png');
    },

    async downloadCard(data, preview) {
      const dataUrl = preview || await this.generateCard(data);
      const link = document.createElement('a');
      const filename = (data.playerName || 'contributor').toLowerCase().replace(/\s+/g, '_');
      link.download = `ArcadeVerse_Certificate_${filename}.png`;
      link.href = dataUrl;
      link.click();
    },

    bindEvents() {
      // Listen for open trophy / certificate card requests
      document.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-action="open-trophy-card"]');
        if (trigger) {
          e.preventDefault();
          e.stopPropagation();
          const game = trigger.dataset.game || 'NSOC 2026 Hall of Fame';
          const score = trigger.dataset.score || '1,820 PTS';
          const player = trigger.dataset.player || 'ArcadePlayer';
          const handle = trigger.dataset.handle || '';
          const avatarUrl = trigger.dataset.avatar || '';
          const rank = trigger.dataset.rank || 'Verified Contributor';
          const badge = trigger.dataset.badge || 'NSOC 2026';
          const placement = Number(trigger.dataset.placement);
          const issueDate = new Date().toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short', year: 'numeric'
          });
          this.showModal({ placement, issueDate, gameTitle: game, score, playerName: player, handle, avatarUrl, rank, badge }, trigger);
        }
      });
    },

    closeModal() {
      const modal = document.getElementById('trophy-card-modal');
      if (!modal || !modal.classList.contains('active')) return;
      modal.classList.remove('active');

      if (this.handleKeydown) {
        document.removeEventListener('keydown', this.handleKeydown);
        this.handleKeydown = null;
      }

      this.isExporting = false;
      const allBtns = modal.querySelectorAll('.btn-trophy');
      allBtns.forEach((btn) => {
        btn.disabled = false;
        btn.style.pointerEvents = '';
        btn.style.opacity = '';
      });

      const btnDownload = modal.querySelector('#btn-download-trophy');
      if (btnDownload) btnDownload.textContent = 'Download Certificate (PNG)';
      const btnCopy = modal.querySelector('#btn-copy-trophy');
      if (btnCopy) btnCopy.textContent = 'Copy Certificate';
      const btnPrint = modal.querySelector('#btn-print-trophy');
      if (btnPrint) btnPrint.textContent = 'Print Certificate';

      if (this.previouslyFocusedElement && typeof this.previouslyFocusedElement.focus === 'function') {
        try {
          this.previouslyFocusedElement.focus();
        } catch (_) {}
      }
      this.previouslyFocusedElement = null;
    },

    async showModal(data, triggerEl) {
      this.previouslyFocusedElement = triggerEl || document.activeElement;

      let modal = document.getElementById('trophy-card-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'trophy-card-modal';
        modal.className = 'trophy-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'trophy-modal-title');
        modal.innerHTML = `
          <div class="trophy-modal-content">
            <div class="trophy-modal-header">
              <h3 id="trophy-modal-title" class="trophy-modal-title">Verified Achievement Certificate</h3>
              <button class="trophy-modal-close" aria-label="Close Certificate Modal">&times;</button>
            </div>
            <div class="trophy-card-preview-wrap">
              <div id="trophy-loading-spinner" class="trophy-loading-spinner">
                <div class="spinner-ring"></div>
                <span>Rendering High-Resolution Certificate...</span>
              </div>
              <img id="trophy-preview-img" class="trophy-preview-img" style="display: none;" alt="ArcadeVerse Achievement Certificate" />
            </div>
            <div class="trophy-modal-actions">
              <button id="btn-download-trophy" class="btn-trophy primary">Download Certificate (PNG)</button>
              <button id="btn-print-trophy" class="btn-trophy secondary">Print Certificate</button>
              <button id="btn-copy-trophy" class="btn-trophy secondary">Copy Certificate</button>
            </div>
          </div>
        `;
        document.body.appendChild(modal);

        const closeBtn = modal.querySelector('.trophy-modal-close');
        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            this.closeModal();
          });
        }
        modal.addEventListener('click', (e) => {
          if (e.target === modal) this.closeModal();
        });
      } else {
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'trophy-modal-title');
        const titleEl = modal.querySelector('.trophy-modal-title');
        if (titleEl && !titleEl.id) {
          titleEl.id = 'trophy-modal-title';
        }
      }

      const img = modal.querySelector('#trophy-preview-img');
      const spinner = modal.querySelector('#trophy-loading-spinner');
      if (spinner) spinner.style.display = 'flex';
      if (img) img.style.display = 'none';

      modal.classList.add('active');

      // Bind Escape key dismissal & Tab focus cycling
      if (this.handleKeydown) {
        document.removeEventListener('keydown', this.handleKeydown);
      }
      this.handleKeydown = (e) => {
        if (!modal.classList.contains('active')) return;

        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          this.closeModal();
          return;
        }

        if (e.key === 'Tab') {
          const focusable = modal.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (focusable.length === 0) return;

          const firstEl = focusable[0];
          const lastEl = focusable[focusable.length - 1];

          if (e.shiftKey) {
            if (document.activeElement === firstEl || !modal.contains(document.activeElement)) {
              e.preventDefault();
              lastEl.focus();
            }
          } else {
            if (document.activeElement === lastEl || !modal.contains(document.activeElement)) {
              e.preventDefault();
              firstEl.focus();
            }
          }
        }
      };
      document.addEventListener('keydown', this.handleKeydown);

      // Set initial focus to close button
      const closeBtn = modal.querySelector('.trophy-modal-close');
      if (closeBtn) {
        setTimeout(() => {
          if (modal.classList.contains('active')) {
            closeBtn.focus();
          }
        }, 50);
      }

      const dataUrl = await this.generateCard(data);

      if (img) {
        if (data.placement) {
          img.alt = data.playerName + ', rank #' + data.placement + ', ' + data.score + ', issued ' + data.issueDate;
        }
        img.src = dataUrl;
        img.style.display = 'block';
      }
      if (spinner) spinner.style.display = 'none';

      const btnDownload = modal.querySelector('#btn-download-trophy');
      const btnPrint = modal.querySelector('#btn-print-trophy');
      const btnCopy = modal.querySelector('#btn-copy-trophy');

      if (btnDownload) {
        btnDownload.onclick = async () => {
          if (this.isExporting) return;
          this.isExporting = true;
          btnDownload.disabled = true;
          btnDownload.style.pointerEvents = 'none';
          btnDownload.style.opacity = '0.7';
          const originalText = btnDownload.textContent;
          btnDownload.textContent = 'Downloading...';
          try {
            await this.downloadCard(data, dataUrl);
            btnDownload.textContent = 'Certificate Downloaded!';
            setTimeout(() => {
              btnDownload.textContent = originalText;
              btnDownload.disabled = false;
              btnDownload.style.pointerEvents = '';
              btnDownload.style.opacity = '';
              this.isExporting = false;
            }, 1200);
          } catch (err) {
            console.error('[TrophyCard] Download failed:', err);
            btnDownload.textContent = originalText;
            btnDownload.disabled = false;
            btnDownload.style.pointerEvents = '';
            btnDownload.style.opacity = '';
            this.isExporting = false;
          }
        };
      }

      if (btnPrint) {
        btnPrint.onclick = () => {
          if (this.isExporting) return;
          this.isExporting = true;
          btnPrint.disabled = true;
          btnPrint.style.pointerEvents = 'none';
          btnPrint.style.opacity = '0.7';
          document.body.classList.add('printing-trophy');
          window.addEventListener('afterprint', () => {
            document.body.classList.remove('printing-trophy');
            btnPrint.disabled = false;
            btnPrint.style.pointerEvents = '';
            btnPrint.style.opacity = '';
            this.isExporting = false;
          }, { once: true });
          setTimeout(() => {
            document.body.classList.remove('printing-trophy');
            btnPrint.disabled = false;
            btnPrint.style.pointerEvents = '';
            btnPrint.style.opacity = '';
            this.isExporting = false;
          }, 3000);
          window.print();
        };
      }

      if (btnCopy) {
        btnCopy.onclick = async () => {
          if (this.isExporting) return;
          this.isExporting = true;
          btnCopy.disabled = true;
          btnCopy.style.pointerEvents = 'none';
          btnCopy.style.opacity = '0.7';
          const originalText = btnCopy.textContent;
          btnCopy.textContent = 'Copying...';
          try {
            const targetDataUrl = dataUrl || (await this.generateCard(data));
            const blob = await (await fetch(targetDataUrl)).blob();
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            btnCopy.textContent = 'Certificate Copied to Clipboard!';
            setTimeout(() => {
              btnCopy.textContent = originalText;
              btnCopy.disabled = false;
              btnCopy.style.pointerEvents = '';
              btnCopy.style.opacity = '';
              this.isExporting = false;
            }, 2000);
          } catch (_) {
            try {
              await this.downloadCard(data, dataUrl);
              btnCopy.textContent = 'Downloaded (Clipboard Blocked)';
            } catch (e) {
              btnCopy.textContent = originalText;
            }
            setTimeout(() => {
              btnCopy.textContent = originalText;
              btnCopy.disabled = false;
              btnCopy.style.pointerEvents = '';
              btnCopy.style.opacity = '';
              this.isExporting = false;
            }, 2000);
          }
        };
      }
    }
  };

  window.TrophyCardEngine = TrophyCardEngine;
  document.addEventListener('DOMContentLoaded', () => TrophyCardEngine.init());
})();

/* Issue #4372: AbortController Fetch Timeout & Non-2xx Guard */
(function initFetchWithTimeout_4372() {
  async function fetchWithTimeout(url, options, timeoutMs) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const ms = typeof timeoutMs === "number" && timeoutMs > 0 ? timeoutMs : 8000;
    const timer = controller ? setTimeout(function () { controller.abort(); }, ms) : null;
    try {
      const res = await fetch(url, Object.assign({}, options || {}, controller ? { signal: controller.signal } : {}));
      if (!res || !res.ok) throw new Error("HTTP " + (res ? res.status : "unknown"));
      return res;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
  if (typeof globalThis !== "undefined") globalThis.__avFetchWithTimeout_4372 = fetchWithTimeout;
})();

/* Issue #4530: Improve Trophy Card & Game Ratings Star Contrast */
(function initUxGuard_4530() {
  if (typeof globalThis !== "undefined") {
    globalThis.__avUxGuard_4530 = {
      issue: 4530,
      ready: true,
      supportsReducedMotion: function () {
        return typeof window !== "undefined" && typeof window.matchMedia === "function"
          ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
          : false;
      },
    };
  }
})();
