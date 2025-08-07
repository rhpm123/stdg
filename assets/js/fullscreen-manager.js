/**
 * 전체화면 관리 시스템
 * FULL 버튼 클릭 시 진짜 전체화면 모드로 전환
 */

class FullscreenManager {
    constructor() {
        this.isFullscreen = false;
        this.gameContainer = null;
        this.fullButton = null;
        this.init();
    }

    init() {
        // DOM 로드 완료 대기
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.setupFullscreen());
        } else {
            this.setupFullscreen();
        }
    }

    setupFullscreen() {
        // 게임 컨테이너와 FULL 버튼 찾기
        this.gameContainer = document.querySelector('.figma-game-container');
        this.fullButton = document.querySelector('#figmaFullBtn') || 
                         document.querySelector('.figma-control-button.full');

        if (!this.gameContainer) {
            console.warn('게임 컨테이너를 찾을 수 없습니다.');
            return;
        }

        if (!this.fullButton) {
            console.warn('FULL 버튼을 찾을 수 없습니다.');
            return;
        }

        // FULL 버튼 클릭 이벤트 연결
        this.fullButton.addEventListener('click', (e) => {
            e.preventDefault();
            this.toggleFullscreen();
        });

        // 전체화면 상태 변경 감지
        document.addEventListener('fullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('webkitfullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('mozfullscreenchange', () => this.handleFullscreenChange());
        document.addEventListener('MSFullscreenChange', () => this.handleFullscreenChange());

        // ESC 키로 전체화면 종료
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isFullscreen) {
                this.exitFullscreen();
            }
        });

        console.log('✅ 전체화면 관리자 초기화 완료');
    }

    async toggleFullscreen() {
        try {
            if (this.isFullscreen) {
                await this.exitFullscreen();
            } else {
                await this.enterFullscreen();
            }
        } catch (error) {
            console.error('전체화면 전환 오류:', error);
            
            // 대체 방법: F11 키 안내
            alert('전체화면을 원하시면 F11 키를 눌러주세요!\n(또는 브라우저 메뉴에서 전체화면 선택)');
        }
    }

    async enterFullscreen() {
        const element = this.gameContainer;
        
        try {
            if (element.requestFullscreen) {
                await element.requestFullscreen();
            } else if (element.webkitRequestFullscreen) {
                await element.webkitRequestFullscreen();
            } else if (element.mozRequestFullScreen) {
                await element.mozRequestFullScreen();
            } else if (element.msRequestFullscreen) {
                await element.msRequestFullscreen();
            } else {
                throw new Error('전체화면 API를 지원하지 않는 브라우저입니다.');
            }

            console.log('🎮 전체화면 모드로 전환됨');
        } catch (error) {
            console.error('전체화면 진입 실패:', error);
            throw error;
        }
    }

    async exitFullscreen() {
        try {
            if (document.exitFullscreen) {
                await document.exitFullscreen();
            } else if (document.webkitExitFullscreen) {
                await document.webkitExitFullscreen();
            } else if (document.mozCancelFullScreen) {
                await document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                await document.msExitFullscreen();
            }

            console.log('🖥️ 일반 화면 모드로 복귀');
        } catch (error) {
            console.error('전체화면 종료 실패:', error);
            throw error;
        }
    }

    handleFullscreenChange() {
        // 전체화면 상태 확인
        this.isFullscreen = !!(
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement
        );

        // 버튼 텍스트 업데이트
        if (this.fullButton) {
            this.fullButton.textContent = this.isFullscreen ? 'EXIT' : 'FULL';
            this.fullButton.setAttribute('aria-label', 
                this.isFullscreen ? '전체화면 종료' : '전체화면 모드');
        }

        // 전체화면 상태에 따른 CSS 클래스 추가/제거
        if (this.gameContainer) {
            if (this.isFullscreen) {
                this.gameContainer.classList.add('fullscreen-active');
            } else {
                this.gameContainer.classList.remove('fullscreen-active');
            }
        }

        console.log(`전체화면 상태: ${this.isFullscreen ? '활성' : '비활성'}`);
    }

    // 수동으로 전체화면 상태 확인
    checkFullscreenSupport() {
        const element = document.documentElement;
        return !!(
            element.requestFullscreen ||
            element.webkitRequestFullscreen ||
            element.mozRequestFullScreen ||
            element.msRequestFullscreen
        );
    }
}

// 전체화면 관리자 인스턴스 생성
const fullscreenManager = new FullscreenManager();

// 전역 접근을 위한 window 객체에 등록
window.fullscreenManager = fullscreenManager;

console.log('🚀 전체화면 관리 시스템 로드됨');