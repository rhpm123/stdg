/**
 * 성능 모니터링 유틸리티
 * 콘솔 메시지 무한 반복 문제 해결 후 성능 개선을 측정합니다.
 */

class PerformanceMonitor {
  constructor() {
    this.metrics = {
      consoleLogCount: 0,
      resizeEventCount: 0,
      orientationChangeCount: 0,
      layoutRecalcCount: 0,
      lastMeasureTime: performance.now(),
      measureInterval: 5000, // 5초마다 측정
      cpuUsageHistory: [],
      memoryUsageHistory: []
    };
    
    this.isMonitoring = false;
    this.monitorInterval = null;
    
    console.log('📊 성능 모니터링 시스템 초기화 완료');
  }

  /**
   * 모니터링 시작
   */
  start() {
    if (this.isMonitoring) {
      return;
    }
    
    this.isMonitoring = true;
    this.metrics.lastMeasureTime = performance.now();
    
    // 콘솔 로그 모니터링
    this.hookConsoleLog();
    
    // 정기적인 성능 측정
    this.monitorInterval = setInterval(() => {
      this.measurePerformance();
    }, this.metrics.measureInterval);
    
    console.log('🚀 성능 모니터링 시작');
  }

  /**
   * 모니터링 중지
   */
  stop() {
    if (!this.isMonitoring) {
      return;
    }
    
    this.isMonitoring = false;
    
    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }
    
    console.log('⏹️ 성능 모니터링 중지');
  }

  /**
   * 콘솔 로그 후킹
   */
  hookConsoleLog() {
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;
    
    console.log = (...args) => {
      this.metrics.consoleLogCount++;
      
      // 특정 패턴의 로그 카운트
      const message = args.join(' ');
      if (message.includes('화면 크기 변경')) {
        this.metrics.resizeEventCount++;
      }
      if (message.includes('Orientation 변경')) {
        this.metrics.orientationChangeCount++;
      }
      if (message.includes('레이아웃 재계산')) {
        this.metrics.layoutRecalcCount++;
      }
      
      return originalLog.apply(console, args);
    };
  }

  /**
   * 성능 측정
   */
  measurePerformance() {
    const now = performance.now();
    const timeDiff = now - this.metrics.lastMeasureTime;
    
    // 메모리 사용량 측정 (지원되는 경우)
    let memoryUsage = null;
    if (performance.memory) {
      memoryUsage = {
        used: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
        total: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
        limit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024)
      };
      this.metrics.memoryUsageHistory.push(memoryUsage);
    }
    
    // CPU 사용량 추정 (로그 빈도 기반)
    const logsPerSecond = (this.metrics.consoleLogCount / timeDiff) * 1000;
    const estimatedCpuUsage = Math.min(logsPerSecond * 0.1, 100); // 추정치
    
    this.metrics.cpuUsageHistory.push(estimatedCpuUsage);
    
    // 히스토리 크기 제한
    if (this.metrics.cpuUsageHistory.length > 20) {
      this.metrics.cpuUsageHistory.shift();
    }
    if (this.metrics.memoryUsageHistory.length > 20) {
      this.metrics.memoryUsageHistory.shift();
    }
    
    this.metrics.lastMeasureTime = now;
    
    // 성능 리포트 출력
    this.generateReport();
    
    // 메트릭 리셋
    this.resetCounters();
  }

  /**
   * 카운터 리셋
   */
  resetCounters() {
    this.metrics.consoleLogCount = 0;
    this.metrics.resizeEventCount = 0;
    this.metrics.orientationChangeCount = 0;
    this.metrics.layoutRecalcCount = 0;
  }

  /**
   * 성능 리포트 생성
   */
  generateReport() {
    const avgCpuUsage = this.metrics.cpuUsageHistory.length > 0 
      ? this.metrics.cpuUsageHistory.reduce((a, b) => a + b, 0) / this.metrics.cpuUsageHistory.length
      : 0;
    
    const latestMemory = this.metrics.memoryUsageHistory.length > 0 
      ? this.metrics.memoryUsageHistory[this.metrics.memoryUsageHistory.length - 1]
      : null;
    
    const report = {
      timestamp: new Date().toLocaleTimeString(),
      logsPerInterval: this.metrics.consoleLogCount,
      resizeEvents: this.metrics.resizeEventCount,
      orientationChanges: this.metrics.orientationChangeCount,
      layoutRecalcs: this.metrics.layoutRecalcCount,
      estimatedCpuUsage: Math.round(avgCpuUsage),
      memoryUsage: latestMemory
    };
    
    console.log('📊 성능 리포트:', report);
    
    // 성능 경고
    if (avgCpuUsage > 20) {
      console.warn('⚠️ 높은 CPU 사용량 감지:', Math.round(avgCpuUsage) + '%');
    }
    
    if (this.metrics.consoleLogCount > 50) {
      console.warn('⚠️ 과도한 콘솔 로그 출력:', this.metrics.consoleLogCount + '회');
    }
  }

  /**
   * 상태 확인
   */
  getStatus() {
    return {
      isMonitoring: this.isMonitoring,
      metrics: this.metrics,
      avgCpuUsage: this.metrics.cpuUsageHistory.length > 0 
        ? this.metrics.cpuUsageHistory.reduce((a, b) => a + b, 0) / this.metrics.cpuUsageHistory.length
        : 0
    };
  }

  /**
   * 성능 테스트 실행
   */
  async runPerformanceTest() {
    console.log('🧪 성능 테스트 시작...');
    
    // 화면 크기 변경 시뮬레이션
    const testSizes = [
      { width: 1920, height: 1080 },
      { width: 1024, height: 768 },
      { width: 768, height: 1024 },
      { width: 480, height: 854 }
    ];
    
    for (const size of testSizes) {
      console.log(`📐 화면 크기 테스트: ${size.width}x${size.height}`);
      
      // 브라우저 크기 변경 시뮬레이션 (실제로는 이벤트만 발생)
      if (window.layoutManager) {
        window.layoutManager.detectDeviceType();
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('✅ 성능 테스트 완료');
  }
}

// 전역 인스턴스 생성

// 전역 인스턴스 생성
const performanceMonitor = new PerformanceMonitor();

/**
 * 게임 성능 최적화 확장 모듈
 */
class GamePerformanceOptimizer {
  constructor() {
    this.imageCache = new Map();
    this.preloadQueue = [];
    this.isPreloading = false;
    this.touchPerformance = {
      lastTouchTime: 0,
      touchResponseThreshold: 16 // 60fps = 16.67ms
    };
    this.particlePool = [];
    this.maxParticlePoolSize = 50;
    
    this.initializeOptimizations();
    console.log('🚀 게임 성능 최적화 모듈 초기화 완료');
  }
  
  /**
   * 최적화 초기화
   */
  initializeOptimizations() {
    this.setupImagePreloading();
    this.setupParticlePool();
    this.optimizeTouchHandling();
    this.setupMemoryCleanup();
  }
  
  /**
   * 이미지 preloading 시스템
   */
  setupImagePreloading() {
    // Service Worker를 통한 이미지 캐싱
    if ('serviceWorker' in navigator) {
      this.registerServiceWorker();
    }
    
    // 이미지 preload 전략
    this.preloadCriticalImages();
  }
  
  /**
   * Critical 이미지 preload
   */
  async preloadCriticalImages() {
    const criticalImages = [
      '/api/image-sets', // 게임 이미지 목록
    ];
    
    for (const imageUrl of criticalImages) {
      try {
        await this.preloadImage(imageUrl);
      } catch (error) {
        console.warn('⚠️ 이미지 preload 실패:', imageUrl, error);
      }
    }
  }
  
  /**
   * 개별 이미지 preload
   */
  preloadImage(url) {
    return new Promise((resolve, reject) => {
      if (this.imageCache.has(url)) {
        resolve(this.imageCache.get(url));
        return;
      }
      
      const img = new Image();
      img.onload = () => {
        this.imageCache.set(url, img);
        resolve(img);
      };
      img.onerror = reject;
      img.src = url;
    });
  }
  
  /**
   * 파티클 오브젝트 풀 설정
   */
  setupParticlePool() {
    for (let i = 0; i < this.maxParticlePoolSize; i++) {
      const particle = this.createParticleElement();
      particle.style.display = 'none';
      this.particlePool.push(particle);
    }
  }
  
  /**
   * 파티클 요소 생성
   */
  createParticleElement() {
    const particle = document.createElement('div');
    particle.className = 'optimized-particle';
    particle.style.position = 'absolute';
    particle.style.pointerEvents = 'none';
    particle.style.willChange = 'transform, opacity';
    particle.style.borderRadius = '50%';
    return particle;
  }
  
  /**
   * 파티클 가져오기 (풀에서)
   */
  getParticleFromPool() {
    for (let particle of this.particlePool) {
      if (particle.style.display === 'none') {
        return particle;
      }
    }
    
    // 풀이 모두 사용 중이면 새로 생성
    const newParticle = this.createParticleElement();
    this.particlePool.push(newParticle);
    return newParticle;
  }
  
  /**
   * 파티클 반환 (풀로)
   */
  returnParticleToPool(particle) {
    particle.style.display = 'none';
    particle.style.transform = 'scale(0)';
    particle.style.opacity = '0';
    particle.className = 'optimized-particle';
    
    if (particle.parentNode) {
      particle.parentNode.removeChild(particle);
    }
  }
  
  /**
   * 터치 핸들링 최적화
   */
  optimizeTouchHandling() {
    // Passive event listeners for better performance
    const passiveEvents = ['touchstart', 'touchmove', 'touchend'];
    
    passiveEvents.forEach(eventType => {
      document.addEventListener(eventType, (e) => {
        this.handleOptimizedTouch(e);
      }, { passive: true });
    });
  }
  
  /**
   * 최적화된 터치 핸들링
   */
  handleOptimizedTouch(event) {
    const now = performance.now();
    const timeSinceLastTouch = now - this.touchPerformance.lastTouchTime;
    
    // 너무 빠른 연속 터치 제한 (디바운싱)
    if (timeSinceLastTouch < this.touchPerformance.touchResponseThreshold) {
      return;
    }
    
    this.touchPerformance.lastTouchTime = now;
    
    // 터치 지연 시간 측정
    if (event.type === 'touchend') {
      const touchLatency = now - (event.timeStamp || now);
      if (touchLatency > 50) {
        console.warn('⚠️ 터치 지연 감지:', touchLatency + 'ms');
      }
    }
  }
  
  /**
   * 메모리 정리 설정
   */
  setupMemoryCleanup() {
    // 5분마다 메모리 정리
    setInterval(() => {
      this.performMemoryCleanup();
    }, 5 * 60 * 1000);
    
    // 페이지 숨김 시 정리
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.performMemoryCleanup();
      }
    });
  }
  
  /**
   * 메모리 정리 실행
   */
  performMemoryCleanup() {
    console.log('🧹 메모리 정리 시작...');
    
    // 이미지 캐시 정리 (사용하지 않는 이미지)
    const maxCacheSize = 20;
    if (this.imageCache.size > maxCacheSize) {
      const entries = Array.from(this.imageCache.entries());
      const toDelete = entries.slice(0, entries.length - maxCacheSize);
      
      toDelete.forEach(([url]) => {
        this.imageCache.delete(url);
      });
      
      console.log(`🗑️ 이미지 캐시 정리: ${toDelete.length}개 항목 삭제`);
    }
    
    // 파티클 풀 정리
    const unusedParticles = this.particlePool.filter(p => p.style.display === 'none');
    if (unusedParticles.length > this.maxParticlePoolSize) {
      const toRemove = unusedParticles.slice(this.maxParticlePoolSize);
      toRemove.forEach(particle => {
        const index = this.particlePool.indexOf(particle);
        if (index > -1) {
          this.particlePool.splice(index, 1);
        }
      });
      
      console.log(`🗑️ 파티클 풀 정리: ${toRemove.length}개 요소 삭제`);
    }
    
    // 강제 가비지 컬렉션 힌트 (지원되는 경우)
    if (window.gc) {
      window.gc();
    }
    
    console.log('✅ 메모리 정리 완료');
  }
  
  /**
   * Service Worker 등록
   */
  async registerServiceWorker() {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('✅ Service Worker 등록 성공:', registration);
    } catch (error) {
      console.warn('⚠️ Service Worker 등록 실패:', error);
    }
  }
  
  /**
   * 성능 벤치마크 실행
   */
  async runPerformanceBenchmark() {
    console.log('🏃‍♂️ 성능 벤치마크 시작...');
    
    const benchmarks = {
      imageLoading: await this.benchmarkImageLoading(),
      clickResponse: await this.benchmarkClickResponse(),
      particleRendering: await this.benchmarkParticleRendering(),
      memoryUsage: this.benchmarkMemoryUsage()
    };
    
    console.log('📊 성능 벤치마크 결과:', benchmarks);
    return benchmarks;
  }
  
  /**
   * 이미지 로딩 벤치마크
   */
  async benchmarkImageLoading() {
    const startTime = performance.now();
    const testImage = '/favicon.ico'; // 작은 테스트 이미지
    
    try {
      await this.preloadImage(testImage);
      const endTime = performance.now();
      return {
        duration: endTime - startTime,
        success: true
      };
    } catch (error) {
      return {
        duration: -1,
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * 클릭 응답 벤치마크
   */
  async benchmarkClickResponse() {
    const testClicks = 10;
    const durations = [];
    
    for (let i = 0; i < testClicks; i++) {
      const startTime = performance.now();
      
      // 가상 클릭 이벤트 생성
      const event = new MouseEvent('click', {
        clientX: Math.random() * window.innerWidth,
        clientY: Math.random() * window.innerHeight
      });
      
      // 클릭 처리 시뮬레이션
      this.handleOptimizedTouch(event);
      
      const endTime = performance.now();
      durations.push(endTime - startTime);
      
      // 다음 테스트까지 잠시 대기
      await new Promise(resolve => setTimeout(resolve, 10));
    }
    
    const avgDuration = durations.reduce((a, b) => a + b) / durations.length;
    return {
      averageResponseTime: avgDuration,
      minResponseTime: Math.min(...durations),
      maxResponseTime: Math.max(...durations)
    };
  }
  
  /**
   * 파티클 렌더링 벤치마크
   */
  async benchmarkParticleRendering() {
    const startTime = performance.now();
    const testParticles = 20;
    const particles = [];
    
    // 파티클 생성 테스트
    for (let i = 0; i < testParticles; i++) {
      const particle = this.getParticleFromPool();
      particles.push(particle);
    }
    
    // 파티클 반환 테스트
    particles.forEach(particle => {
      this.returnParticleToPool(particle);
    });
    
    const endTime = performance.now();
    
    return {
      duration: endTime - startTime,
      particlesPerSecond: (testParticles / (endTime - startTime)) * 1000
    };
  }
  
  /**
   * 메모리 사용량 벤치마크
   */
  benchmarkMemoryUsage() {
    if (!performance.memory) {
      return { supported: false };
    }
    
    return {
      supported: true,
      usedJSHeapSize: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
      totalJSHeapSize: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
      jsHeapSizeLimit: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024),
      cacheSize: this.imageCache.size,
      particlePoolSize: this.particlePool.length
    };
  }
}

// 전역 성능 최적화 인스턴스 생성
const gamePerformanceOptimizer = new GamePerformanceOptimizer();

// 전역 접근을 위한 export
if (typeof window !== 'undefined') {
  window.performanceMonitor = performanceMonitor;
  window.gamePerformanceOptimizer = gamePerformanceOptimizer;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { PerformanceMonitor, GamePerformanceOptimizer };
}

// 모듈 내보내기
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PerformanceMonitor;
} else {
  window.PerformanceMonitor = PerformanceMonitor;
  window.performanceMonitor = performanceMonitor;
}

// 개발자 도구에서 사용할 수 있는 전역 메서드
window.startPerformanceMonitor = () => performanceMonitor.start();
window.stopPerformanceMonitor = () => performanceMonitor.stop();
window.getPerformanceStatus = () => performanceMonitor.getStatus();
window.runPerformanceTest = () => performanceMonitor.runPerformanceTest(); 