/**
 * 이미지 비교 - 결과 표시 로직 모듈
 * 
 * @author Shrimp Task Manager
 * @version 1.0.0
 */

class ImageComparisonDisplay {
  constructor() {
    this.displayMode = 'circle';
    this.answerMode = 'exact';
  }

  /**
   * 차이점 표시 함수
   */
  displayDifferences(result, modifiedContainer, modifiedImage, displayMode = this.displayMode) {
    // 기존 캔버스 제거
    const existingCanvases = modifiedContainer.querySelectorAll('canvas:not(#result-canvas)');
    existingCanvases.forEach(canvas => canvas.remove());
    
    const rect = modifiedImage.getBoundingClientRect();
    const imageWidth = modifiedImage.naturalWidth;
    const imageHeight = modifiedImage.naturalHeight;
    const scaleX = rect.width / imageWidth;
    const scaleY = rect.height / imageHeight;
    
    const colorLegend = document.getElementById('color-legend');
    
    if (displayMode === 'circle') {
      // 원형 표시
      this.showCircleRegions(result.regions, scaleX, scaleY, modifiedContainer);
    } else if (displayMode === 'pixel') {
      // 픽셀 표시
      this.showPixelRegions(result.regions, scaleX, scaleY, modifiedContainer, 'rgba(255, 0, 0, 0.7)');
    } else if (displayMode === 'pre-merge') {
      // 병합 전 영역
      this.showPixelRegions(result.originalRegions, scaleX, scaleY, modifiedContainer, 'rgba(255, 165, 0, 0.7)');
    } else if (displayMode === 'both') {
      // 병합 전/후 비교
      this.showPixelRegions(result.originalRegions, scaleX, scaleY, modifiedContainer, 'rgba(255, 165, 0, 0.7)');
      this.showPixelRegions(result.regions, scaleX, scaleY, modifiedContainer, 'rgba(255, 0, 0, 0.7)');
      if (colorLegend) colorLegend.style.display = 'flex';
    }
    
    if (displayMode !== 'both' && colorLegend) {
      colorLegend.style.display = 'none';
    }
  }

  /**
   * 원형으로 영역 표시
   */
  showCircleRegions(regions, scaleX, scaleY, container) {
    regions.forEach(region => {
      let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
      
      for (const pixel of region) {
        minX = Math.min(minX, pixel.x);
        minY = Math.min(minY, pixel.y);
        maxX = Math.max(maxX, pixel.x);
        maxY = Math.max(maxY, pixel.y);
      }
      
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const radius = Math.max(maxX - minX, maxY - minY) / 2 + 10;
      
      const circle = document.createElement('div');
      circle.className = 'point';
      circle.style.left = (centerX * scaleX) + 'px';
      circle.style.top = (centerY * scaleY) + 'px';
      circle.style.width = (radius * 2 * scaleX) + 'px';
      circle.style.height = (radius * 2 * scaleY) + 'px';
      
      container.appendChild(circle);
    });
  }

  /**
   * 픽셀로 영역 표시
   */
  showPixelRegions(regions, scaleX, scaleY, container, color = 'rgba(255, 0, 0, 0.7)') {
    const canvas = document.createElement('canvas');
    canvas.width = container.querySelector('img').getBoundingClientRect().width;
    canvas.height = container.querySelector('img').getBoundingClientRect().height;
    canvas.style.position = 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '5';
    
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = color;
    
    regions.forEach(region => {
      region.forEach(pixel => {
        const x = pixel.x * scaleX;
        const y = pixel.y * scaleY;
        const size = Math.max(1, Math.min(scaleX, scaleY));
        ctx.fillRect(x - size/2, y - size/2, size, size);
      });
    });
    
    container.appendChild(canvas);
  }

  /**
   * 정답 영역 표시 (게임 모드용)
   */
  showAnswerRegions(regions, scaleX, scaleY, container, answerMode = this.answerMode) {
    regions.forEach((region, index) => {
      if (answerMode === 'exact') {
        this.showExactAnswer(region, scaleX, scaleY, container, index);
      } else if (answerMode === 'outline') {
        this.showOutlineAnswer(region, scaleX, scaleY, container, index);
      } else if (answerMode === 'outline-dots') {
        this.showOutlineDotsAnswer(region, scaleX, scaleY, container, index);
      }
    });
  }

  /**
   * 정확한 영역 표시
   */
  showExactAnswer(region, scaleX, scaleY, container, index) {
    const canvas = document.createElement('canvas');
    canvas.width = container.querySelector('img').getBoundingClientRect().width;
    canvas.height = container.querySelector('img').getBoundingClientRect().height;
    canvas.style.position = 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '10';
    canvas.className = `answer-region-${index}`;
    
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
    
    region.forEach(pixel => {
      const x = pixel.x * scaleX;
      const y = pixel.y * scaleY;
      const size = Math.max(2, Math.min(scaleX, scaleY) * 2);
      ctx.fillRect(x - size/2, y - size/2, size, size);
    });
    
    container.appendChild(canvas);
  }

  /**
   * 외곽선 표시
   */
  showOutlineAnswer(region, scaleX, scaleY, container, index) {
    const canvas = document.createElement('canvas');
    canvas.width = container.querySelector('img').getBoundingClientRect().width;
    canvas.height = container.querySelector('img').getBoundingClientRect().height;
    canvas.style.position = 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '10';
    canvas.className = `answer-region-${index}`;
    
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = 'rgba(0, 255, 0, 0.9)';
    ctx.lineWidth = 2;
    
    // 외곽선 생성
    const contours = this.generateContours(region);
    
    for (const contour of contours) {
      if (contour.length < 3) continue;
      
      ctx.beginPath();
      
      // 첫 점으로 이동
      const firstPixel = contour[0];
      ctx.moveTo(firstPixel.x * scaleX, firstPixel.y * scaleY);
      
      // 나머지 점들 연결
      for (let i = 1; i < contour.length; i++) {
        const pixel = contour[i];
        ctx.lineTo(pixel.x * scaleX, pixel.y * scaleY);
      }
      
      // 외곽선 닫기
      ctx.closePath();
      ctx.stroke();
    }
    
    container.appendChild(canvas);
  }

  /**
   * 외곽선 + 내부 점 표시
   */
  showOutlineDotsAnswer(region, scaleX, scaleY, container, index) {
    // 외곽선 표시
    this.showOutlineAnswer(region, scaleX, scaleY, container, index);
    
    // 내부 점 표시
    const canvas = document.createElement('canvas');
    canvas.width = container.querySelector('img').getBoundingClientRect().width;
    canvas.height = container.querySelector('img').getBoundingClientRect().height;
    canvas.style.position = 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '11';
    canvas.className = `answer-dots-${index}`;
    
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(255, 0, 0, 0.7)';
    
    region.forEach(pixel => {
      const displayX = pixel.x * scaleX;
      const displayY = pixel.y * scaleY;
      const dotSize = 1;
      
      ctx.beginPath();
      ctx.arc(displayX, displayY, dotSize, 0, Math.PI * 2);
      ctx.fill();
    });
    
    container.appendChild(canvas);
  }

  /**
   * 외곽선 생성 (단순화된 버전)
   */
  generateContours(region) {
    if (region.length === 0) return [];
    
    // 영역의 경계 계산
    let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
    
    for (const pixel of region) {
      minX = Math.min(minX, pixel.x);
      minY = Math.min(minY, pixel.y);
      maxX = Math.max(maxX, pixel.x);
      maxY = Math.max(maxY, pixel.y);
    }
    
    const width = maxX - minX + 1;
    const height = maxY - minY + 1;
    
    // 픽셀 맵 생성
    const pixelMap = new Uint8Array(width * height);
    for (const pixel of region) {
      const x = pixel.x - minX;
      const y = pixel.y - minY;
      pixelMap[y * width + x] = 1;
    }
    
    // 외곽선 추출 (단순화된 Moore 추적)
    const contours = [];
    const visited = new Uint8Array(width * height);
    
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (pixelMap[y * width + x] === 1 && visited[y * width + x] === 0) {
          const contour = this.traceContour(x, y, width, height, pixelMap, visited);
          if (contour.length > 0) {
            // 좌표를 원래 이미지 좌표로 변환
            const transformedContour = contour.map(p => ({
              x: p.x + minX,
              y: p.y + minY
            }));
            contours.push(transformedContour);
          }
        }
      }
    }
    
    return contours;
  }

  /**
   * 외곽선 추적
   */
  traceContour(startX, startY, width, height, pixelMap, visited) {
    const contour = [];
    const directions = [
      {dx: 1, dy: 0},   // 오른쪽
      {dx: 0, dy: 1},   // 아래
      {dx: -1, dy: 0},  // 왼쪽
      {dx: 0, dy: -1}   // 위
    ];
    
    let x = startX;
    let y = startY;
    let dir = 0;
    
    do {
      visited[y * width + x] = 1;
      contour.push({x, y});
      
      // 다음 외곽선 픽셀 찾기
      let found = false;
      for (let i = 0; i < 4; i++) {
        const nextDir = (dir + i) % 4;
        const nextX = x + directions[nextDir].dx;
        const nextY = y + directions[nextDir].dy;
        
        if (nextX >= 0 && nextX < width && nextY >= 0 && nextY < height &&
            pixelMap[nextY * width + nextX] === 1 && visited[nextY * width + nextX] === 0) {
          x = nextX;
          y = nextY;
          dir = nextDir;
          found = true;
          break;
        }
      }
      
      if (!found) break;
    } while (x !== startX || y !== startY);
    
    return contour;
  }

  /**
   * 힌트 맵 표시
   */
  showHintMap(answerRegions, foundAnswers, scaleX, scaleY, container) {
    const canvas = document.createElement('canvas');
    canvas.width = container.querySelector('img').getBoundingClientRect().width;
    canvas.height = container.querySelector('img').getBoundingClientRect().height;
    canvas.style.position = 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '5';
    canvas.className = 'hint-map';
    
    const ctx = canvas.getContext('2d');
    
    // 아직 찾지 못한 영역에 대해 힌트 표시
    for (let i = 0; i < answerRegions.length; i++) {
      if (!foundAnswers[i]) {
        const region = answerRegions[i];
        
        // 영역의 경계 계산
        let minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
        
        for (const pixel of region) {
          minX = Math.min(minX, pixel.x);
          minY = Math.min(minY, pixel.y);
          maxX = Math.max(maxX, pixel.x);
          maxY = Math.max(maxY, pixel.y);
        }
        
        // 영역의 중심점 계산
        const centerX = Math.round((minX + maxX) / 2);
        const centerY = Math.round((minY + maxY) / 2);
        
        // 힌트 원 그리기
        ctx.beginPath();
        ctx.arc(centerX * scaleX, centerY * scaleY, 30, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 0, 0.8)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    
    container.appendChild(canvas);
    
    // 3초 후 힌트 제거
    setTimeout(() => {
      const hintCanvas = container.querySelector('.hint-map');
      if (hintCanvas) {
        hintCanvas.remove();
      }
    }, 3000);
  }

  /**
   * 모든 표시 요소 제거
   */
  clearDisplay(container) {
    const canvases = container.querySelectorAll('canvas:not(#result-canvas)');
    canvases.forEach(canvas => canvas.remove());
    
    const points = container.querySelectorAll('.point');
    points.forEach(point => point.remove());
    
    const highlights = container.querySelectorAll('.highlight-area, .outline-area');
    highlights.forEach(highlight => highlight.remove());
  }

  /**
   * 설정 업데이트
   */
  updateSettings(options) {
    if (options.displayMode) this.displayMode = options.displayMode;
    if (options.answerMode) this.answerMode = options.answerMode;
  }
}

// 전역 인스턴스 생성
const imageComparisonDisplay = new ImageComparisonDisplay();

// 브라우저 환경에서 전역 접근 제공
if (typeof window !== 'undefined') {
  window.imageComparisonDisplay = imageComparisonDisplay;
  window.ImageComparisonDisplay = ImageComparisonDisplay;
  
  // GameModuleLoader 시스템에 등록
  if (typeof registerModule === 'function') {
    registerModule('imageComparisonDisplay', imageComparisonDisplay, ['imageComparisonCore']);
    console.log('🔧 imageComparisonDisplay가 모듈 로더에 등록되었습니다.');
  }
  
  console.log('✅ ImageComparisonDisplay 모듈이 로드되었습니다.');
}

// Node.js 환경 지원
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ImageComparisonDisplay, imageComparisonDisplay };
} 