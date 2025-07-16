/**
 * 로그 레벨 관리 시스템
 * 환경별로 로그 출력 레벨을 제어하여 성능을 향상시킵니다.
 */

class Logger {
  constructor() {
    // 로그 레벨 정의 (낮은 숫자일수록 높은 우선순위)
    this.levels = {
      ERROR: 0,
      WARN: 1,
      INFO: 2,
      DEBUG: 3
    };
    
    // 기본 로그 레벨 설정
    this.currentLevel = this.detectEnvironmentLevel();
    
    // 스타일 정의
    this.styles = {
      ERROR: 'color: #ff4444; font-weight: bold;',
      WARN: 'color: #ffaa00; font-weight: bold;',
      INFO: 'color: #4444ff; font-weight: bold;',
      DEBUG: 'color: #888888;'
    };
    
    console.log(`🚀 Logger 초기화 완료 - 현재 레벨: ${this.getLevelName(this.currentLevel)}`);
  }

  /**
   * 환경에 따른 로그 레벨 자동 감지
   */
  detectEnvironmentLevel() {
    // URL 기반 환경 감지
    const hostname = window.location.hostname;
    const isProduction = hostname !== 'localhost' && hostname !== '127.0.0.1';
    
    // 로컬 스토리지에서 설정 확인
    const savedLevel = localStorage.getItem('debugLogLevel');
    if (savedLevel && this.levels.hasOwnProperty(savedLevel)) {
      return this.levels[savedLevel];
    }
    
    // 개발자 도구 열림 상태 확인
    const isDevToolsOpen = window.outerHeight - window.innerHeight > 200;
    
    // 환경별 기본 레벨 설정
    if (isProduction) {
      return this.levels.WARN; // 프로덕션: WARN 이상만 출력
    } else if (isDevToolsOpen) {
      return this.levels.DEBUG; // 개발자 도구 열림: 모든 로그 출력
    } else {
      return this.levels.INFO; // 개발환경: INFO 이상만 출력
    }
  }

  /**
   * 로그 레벨 변경
   */
  setLevel(level) {
    if (typeof level === 'string') {
      level = this.levels[level.toUpperCase()];
    }
    
    if (level !== undefined) {
      this.currentLevel = level;
      localStorage.setItem('debugLogLevel', this.getLevelName(level));
      console.log(`📊 로그 레벨 변경: ${this.getLevelName(level)}`);
    }
  }

  /**
   * 현재 로그 레벨 이름 반환
   */
  getLevelName(level) {
    return Object.keys(this.levels).find(key => this.levels[key] === level) || 'UNKNOWN';
  }

  /**
   * 로그 출력 여부 판단
   */
  shouldLog(level) {
    return level <= this.currentLevel;
  }

  /**
   * 통합 로그 출력 메서드
   */
  log(level, message, ...args) {
    if (!this.shouldLog(level)) {
      return;
    }

    const levelName = this.getLevelName(level);
    const style = this.styles[levelName];
    const timestamp = new Date().toLocaleTimeString();
    
    // 로그 레벨에 따른 출력 메서드 선택
    const logMethod = level <= this.levels.ERROR ? console.error :
                     level <= this.levels.WARN ? console.warn :
                     console.log;
    
    if (style) {
      logMethod(`%c[${timestamp}] ${levelName}:`, style, message, ...args);
    } else {
      logMethod(`[${timestamp}] ${levelName}:`, message, ...args);
    }
  }

  /**
   * 로그 레벨별 메서드들
   */
  error(message, ...args) {
    this.log(this.levels.ERROR, message, ...args);
  }

  warn(message, ...args) {
    this.log(this.levels.WARN, message, ...args);
  }

  info(message, ...args) {
    this.log(this.levels.INFO, message, ...args);
  }

  debug(message, ...args) {
    this.log(this.levels.DEBUG, message, ...args);
  }

  /**
   * 성능 측정을 위한 그룹 로그
   */
  group(title, collapsed = false) {
    if (this.shouldLog(this.levels.DEBUG)) {
      if (collapsed) {
        console.groupCollapsed(title);
      } else {
        console.group(title);
      }
    }
  }

  groupEnd() {
    if (this.shouldLog(this.levels.DEBUG)) {
      console.groupEnd();
    }
  }

  /**
   * 성능 측정 메서드
   */
  time(label) {
    if (this.shouldLog(this.levels.DEBUG)) {
      console.time(label);
    }
  }

  timeEnd(label) {
    if (this.shouldLog(this.levels.DEBUG)) {
      console.timeEnd(label);
    }
  }

  /**
   * 로그 상태 확인
   */
  getStatus() {
    return {
      currentLevel: this.getLevelName(this.currentLevel),
      environment: window.location.hostname,
      levels: this.levels
    };
  }
}

// 전역 인스턴스 생성
const logger = new Logger();

// 모듈 내보내기
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Logger;
} else {
  window.Logger = Logger;
  window.logger = logger;
}

// 개발자 도구에서 사용할 수 있는 전역 메서드
window.setLogLevel = (level) => logger.setLevel(level);
window.getLogStatus = () => logger.getStatus(); 