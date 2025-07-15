/**
 * 틀린그림찾기 게임 - Orientation Controller 모듈
 * 모바일 기기에서 가로모드를 강제하는 기능을 담당합니다.
 * 
 * @author Shrimp Task Manager
 * @version 2.0.0 - 모듈화 개선버전
 */

import { OrientationCore } from './orientation/orientation-core.js';
import { OrientationDetection } from './orientation/orientation-detection.js';
import { OrientationFallback } from './orientation/orientation-fallback.js';

class OrientationController {
  constructor() {
    // 코어 모듈 초기화
    this.core = new OrientationCore();
    
    // 상태 속성 공유
    this.isSupported = this.core.isSupported;
    this.isLandscape = this.core.isLandscape;
    this.callbacks = this.core.callbacks;
    this.initialized = this.core.initialized;
    
    // 상태 동기화
    this.syncState();
    
    console.log('🔄 OrientationController v2.0 초기화 완료');
  }
  
  /**
   * 상태 동기화
   */
  syncState() {
    const state = this.core.getState();
    this.isSupported = state.isSupported;
    this.isLandscape = state.isLandscape;
    this.initialized = state.initialized;
  }
  
  /**
   * 브라우저 지원 여부 확인
   * @returns {boolean} 지원 여부
   */
  checkOrientationSupport() {
    return OrientationDetection.checkOrientationSupport();
  }
  
  /**
   * 브라우저 지원 정보 수집
   * @returns {Object} 지원 정보
   */
  getBrowserSupportInfo() {
    return OrientationDetection.getBrowserSupportInfo();
  }
  
  /**
   * 모바일 기기 여부 확인
   * @returns {boolean} 모바일 기기 여부
   */
  isMobileDevice() {
    return OrientationDetection.isMobileDevice();
  }
  
  /**
   * 현재 방향 상태 업데이트
   */
  updateOrientationState() {
    this.core.updateOrientationState();
    this.syncState();
  }
  
  /**
   * 가로모드 강제 시도
   * @returns {Promise<boolean>} 성공 여부
   */
  async forceLandscapeMode() {
    const result = await this.core.forceLandscapeMode();
    this.syncState();
    return result;
  }
  
  /**
   * 전체화면 모드 진입
   * @returns {Promise<boolean>} 성공 여부
   */
  async enterFullscreen() {
    return await OrientationFallback.tryFullscreenMode();
  }
  
  /**
   * 전체화면 모드 종료
   * @returns {Promise<boolean>} 성공 여부
   */
  async exitFullscreen() {
    return await this.core.exitFullscreen();
  }
  
  /**
   * 게임 시작 시 전체화면 모드 자동 진입
   * @returns {Promise<boolean>} 성공 여부
   */
  async enterFullscreenForGame() {
    return await this.core.enterFullscreenForGame();
  }
  
  /**
   * 콜백 등록
   * @param {string} eventType 이벤트 타입
   * @param {Function} callback 콜백 함수
   */
  addEventListener(eventType, callback) {
    this.core.addEventListener(eventType, callback);
  }
  
  /**
   * 콜백 제거
   * @param {string} eventType 이벤트 타입
   * @param {Function} callback 콜백 함수
   */
  removeEventListener(eventType, callback) {
    this.core.removeEventListener(eventType, callback);
  }
  
  /**
   * 콜백 실행
   * @param {string} eventType 이벤트 타입
   * @param {Object} eventData 이벤트 데이터
   */
  triggerCallbacks(eventType, eventData) {
    this.core.triggerCallbacks(eventType, eventData);
  }
  
  /**
   * 방향 변경 이벤트 처리
   * @param {string} source 이벤트 발생원
   */
  handleOrientationChange(source) {
    this.core.handleOrientationChange(source);
    this.syncState();
  }
  
  /**
   * 현재 상태 정보 반환
   * @returns {Object} 상태 정보
   */
  getState() {
    return this.core.getState();
  }
  
  /**
   * 방향 상태 업데이트 처리
   * @deprecated 하위 호환성을 위해 유지
   */
  handleFullscreenChange() {
    this.core.handleFullscreenChange();
    this.syncState();
  }
  
  /**
   * 전체화면 이벤트 리스너 설정
   * @deprecated 하위 호환성을 위해 유지
   */
  setupFullscreenListeners() {
    // 이미 OrientationCore에서 처리됨
    console.log('⚠️ setupFullscreenListeners 이미 OrientationCore에서 처리됨');
  }
  
  /**
   * 폴백 메커니즘 우선순위 설정
   * @deprecated 하위 호환성을 위해 유지
   */
  setupFallbackPriority(supportInfo) {
    return OrientationFallback.setupFallbackPriority(supportInfo);
  }
  
  /**
   * Screen Orientation API 사용 시도
   * @deprecated 하위 호환성을 위해 유지
   */
  async tryScreenOrientationAPI() {
    return await OrientationFallback.tryScreenOrientationAPI();
  }
  
  /**
   * OrientationChange 이벤트 기반 감지
   * @deprecated 하위 호환성을 위해 유지
   */
  async tryOrientationChangeEvent() {
    return await OrientationFallback.tryOrientationChangeEvent();
  }
  
  /**
   * CSS 미디어쿼리 기반 감지
   * @deprecated 하위 호환성을 위해 유지
   */
  tryCSSMediaQueryDetection() {
    return OrientationFallback.tryCSSMediaQueryDetection();
  }
  
  /**
   * 시각적 안내만 제공
   * @deprecated 하위 호환성을 위해 유지
   */
  tryVisualIndicatorOnly() {
    return OrientationFallback.tryVisualIndicatorOnly();
  }
  
  /**
   * Bottom-bar 모드 업데이트
   * @deprecated 하위 호환성을 위해 유지
   */
  updateBottomBarMode() {
    this.core.updateBottomBarMode();
  }
}

// 전역 인스턴스 생성 (선택적)
if (typeof window !== 'undefined') {
  window.OrientationController = OrientationController;
  
  // 자동 초기화 (DOMContentLoaded 시)
  document.addEventListener('DOMContentLoaded', () => {
    if (!window.orientationController) {
      window.orientationController = new OrientationController();
      console.log('🌐 전역 OrientationController 인스턴스 생성');
    }
  });
}
