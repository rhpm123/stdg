/**
 * 이미지 비교 - 차이점 분석 알고리즘 모듈
 * 
 * @author Shrimp Task Manager
 * @version 1.0.0
 */

class ImageComparisonCore {
  constructor() {
    this.threshold = 30;
    this.minAreaSize = 100;
    this.maxMergeDistance = 50;
  }

  /**
   * 두 점 사이의 거리 계산
   */
  calculateDistance(point1, point2) {
    return Math.sqrt(
      Math.pow(point1.x - point2.x, 2) + 
      Math.pow(point1.y - point2.y, 2)
    );
  }

  /**
   * 두 영역이 서로 겹치거나 근접한지 확인
   */
  areRegionsClose(region1, region2, maxDistance) {
    // 모든 점 조합에 대해 최소 거리 찾기
    for (const pixel1 of region1) {
      for (const pixel2 of region2) {
        const distance = this.calculateDistance(pixel1, pixel2);
        if (distance <= maxDistance) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * 영역들을 병합
   */
  mergeRegions(regions, maxDistance) {
    if (regions.length <= 1) return regions;
    
    let merged = true;
    let mergedRegions = [...regions];
    
    // 더 이상 병합할 영역이 없을 때까지 반복
    while (merged) {
      merged = false;
      
      // 현재 영역 목록 복사
      const currentRegions = [...mergedRegions];
      mergedRegions = [];
      
      // 이미 병합된 영역 추적
      const processedIndices = new Set();
      
      for (let i = 0; i < currentRegions.length; i++) {
        if (processedIndices.has(i)) continue;
        
        let mergedRegion = [...currentRegions[i]];
        processedIndices.add(i);
        
        // 다른 모든 영역과 비교
        for (let j = 0; j < currentRegions.length; j++) {
          if (i === j || processedIndices.has(j)) continue;
          
          // 두 영역이 충분히 가까우면 병합
          if (this.areRegionsClose(mergedRegion, currentRegions[j], maxDistance)) {
            mergedRegion = [...mergedRegion, ...currentRegions[j]];
            processedIndices.add(j);
            merged = true;
          }
        }
        
        mergedRegions.push(mergedRegion);
      }
    }
    
    return mergedRegions;
  }

  /**
   * 이미지 차이점 감지 함수 (항상 naturalSize 기준)
   */
  async detectDifferences(originalImage, modifiedImage, options = {}) {
    const {
      threshold = this.threshold,
      minAreaSize = this.minAreaSize,
      maxMergeDistance = this.maxMergeDistance
    } = options;

    // 이미지 크기 확인
    const imageWidth = originalImage.naturalWidth;
    const imageHeight = originalImage.naturalHeight;
    
    if (imageWidth !== modifiedImage.naturalWidth || imageHeight !== modifiedImage.naturalHeight) {
      throw new Error('이미지 크기가 일치하지 않습니다.');
    }

    // 캔버스 설정
    const canvas = document.createElement('canvas');
    canvas.width = imageWidth;
    canvas.height = imageHeight;
    const ctx = canvas.getContext('2d');
    
    console.log('🔍 분석 시작:', {
      캔버스크기: `${imageWidth}x${imageHeight}`,
      원본naturalSize: `${originalImage.naturalWidth}x${originalImage.naturalHeight}`,
      수정naturalSize: `${modifiedImage.naturalWidth}x${modifiedImage.naturalHeight}`,
      기준: 'naturalSize'
    });
    
    let originalData, modifiedData;
    
    try {
      // 원본 이미지 그리기
      ctx.drawImage(originalImage, 0, 0, imageWidth, imageHeight);
      originalData = ctx.getImageData(0, 0, imageWidth, imageHeight);
      
      // 수정된 이미지 그리기
      ctx.clearRect(0, 0, imageWidth, imageHeight);
      ctx.drawImage(modifiedImage, 0, 0, imageWidth, imageHeight);
      modifiedData = ctx.getImageData(0, 0, imageWidth, imageHeight);
    } catch (corsError) {
      console.log('CORS 오류 발생, 서버 프록시를 통해 이미지 재로드 시도...');
      
      // CORS 오류 시 서버에서 이미지를 다시 로드 (동적 URL 처리)
      const originalProxyUrl = originalImage.src.includes('supabase.co') ? 
        originalImage.src.replace(/https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\//, '/api/storage/image/') :
        originalImage.src;
      const modifiedProxyUrl = modifiedImage.src.includes('supabase.co') ?
        modifiedImage.src.replace(/https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\//, '/api/storage/image/') :
        modifiedImage.src;
      
      // 임시 이미지 요소 생성
      const tempOriginal = new Image();
      const tempModified = new Image();
      tempOriginal.crossOrigin = "anonymous";
      tempModified.crossOrigin = "anonymous";
      
      // 프록시를 통한 이미지 로드 대기
      await new Promise((resolve, reject) => {
        let loadedCount = 0;
        
        tempOriginal.onload = () => {
          loadedCount++;
          if (loadedCount === 2) resolve();
        };
        
        tempModified.onload = () => {
          loadedCount++;
          if (loadedCount === 2) resolve();
        };
        
        tempOriginal.onerror = tempModified.onerror = reject;
        
        tempOriginal.src = originalProxyUrl;
        tempModified.src = modifiedProxyUrl;
      });
      
      // 캔버스에 프록시 이미지 그리기
      ctx.drawImage(tempOriginal, 0, 0, imageWidth, imageHeight);
      originalData = ctx.getImageData(0, 0, imageWidth, imageHeight);
      
      ctx.clearRect(0, 0, imageWidth, imageHeight);
      ctx.drawImage(tempModified, 0, 0, imageWidth, imageHeight);
      modifiedData = ctx.getImageData(0, 0, imageWidth, imageHeight);
    }

    // 픽셀 단위 차이점 감지
    const regions = this.findDifferenceRegions(originalData, modifiedData, threshold, minAreaSize);
    
    // 영역 병합
    const mergedRegions = this.mergeRegions(regions, maxMergeDistance);
    
    console.log(`필터링 전 ${regions.length}개의 영역 감지됨`);
    console.log(`병합 후 ${mergedRegions.length}개의 영역 감지됨`);
    
    return {
      count: mergedRegions.length,
      regions: mergedRegions,
      originalRegions: regions,
      pixelCount: mergedRegions.reduce((sum, region) => sum + region.length, 0)
    };
  }

  /**
   * 차이점 영역 찾기 (연결된 픽셀 그룹화)
   */
  findDifferenceRegions(originalData, modifiedData, threshold, minAreaSize) {
    const imageWidth = originalData.width;
    const imageHeight = originalData.height;
    
    // 차이점 맵 생성
    const differenceMap = new Uint8Array(imageWidth * imageHeight);
    
    // 픽셀 비교
    for (let i = 0; i < originalData.data.length; i += 4) {
      const pixelIndex = i / 4;
      
      const r1 = originalData.data[i];
      const g1 = originalData.data[i + 1];
      const b1 = originalData.data[i + 2];
      
      const r2 = modifiedData.data[i];
      const g2 = modifiedData.data[i + 1];
      const b2 = modifiedData.data[i + 2];
      
      const diff = Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2);
      
      if (diff > threshold) {
        differenceMap[pixelIndex] = 1;
      }
    }
    
    // 연결된 영역 찾기
    const regions = [];
    const visited = new Uint8Array(imageWidth * imageHeight);
    
    for (let y = 0; y < imageHeight; y++) {
      for (let x = 0; x < imageWidth; x++) {
        const index = y * imageWidth + x;
        
        if (differenceMap[index] === 1 && visited[index] === 0) {
          // 새로운 연결된 영역 시작
          const region = [];
          const queue = [{x, y}];
          visited[index] = 1;
          
          // BFS로 연결된 픽셀 탐색
          while (queue.length > 0) {
            const current = queue.shift();
            region.push(current);
            
            // 8방향 인접 픽셀 확인
            const directions = [
              {dx: -1, dy: -1}, {dx: 0, dy: -1}, {dx: 1, dy: -1},
              {dx: -1, dy: 0}, {dx: 1, dy: 0},
              {dx: -1, dy: 1}, {dx: 0, dy: 1}, {dx: 1, dy: 1}
            ];
            
            for (const dir of directions) {
              const nx = current.x + dir.dx;
              const ny = current.y + dir.dy;
              
              if (nx >= 0 && nx < imageWidth && ny >= 0 && ny < imageHeight) {
                const neighborIndex = ny * imageWidth + nx;
                
                if (differenceMap[neighborIndex] === 1 && visited[neighborIndex] === 0) {
                  queue.push({x: nx, y: ny});
                  visited[neighborIndex] = 1;
                }
              }
            }
          }
          
          // 충분히 큰 영역만 저장
          if (region.length >= minAreaSize) {
            regions.push(region);
          }
        }
      }
    }
    
    return regions;
  }

  /**
   * 설정값 업데이트
   */
  updateSettings(options) {
    if (options.threshold !== undefined) this.threshold = options.threshold;
    if (options.minAreaSize !== undefined) this.minAreaSize = options.minAreaSize;
    if (options.maxMergeDistance !== undefined) this.maxMergeDistance = options.maxMergeDistance;
  }
}

// 전역 인스턴스 생성
const imageComparisonCore = new ImageComparisonCore();

// 브라우저 환경에서 전역 접근 제공
if (typeof window !== 'undefined') {
  window.imageComparisonCore = imageComparisonCore;
  window.ImageComparisonCore = ImageComparisonCore;
  
  // GameModuleLoader 시스템에 등록
  if (typeof registerModule === 'function') {
    registerModule('imageComparisonCore', imageComparisonCore, []);
    console.log('🔧 imageComparisonCore가 모듈 로더에 등록되었습니다.');
  }
  
  console.log('✅ ImageComparisonCore 모듈이 로드되었습니다.');
}

// Node.js 환경 지원
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { ImageComparisonCore, imageComparisonCore };
}