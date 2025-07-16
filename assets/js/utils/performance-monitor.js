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
const performanceMonitor = new PerformanceMonitor();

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