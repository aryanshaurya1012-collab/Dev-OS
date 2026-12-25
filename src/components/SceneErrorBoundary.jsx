import React from 'react';
import FallbackGallery2D from './FallbackGallery2D';

export default class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn('WebGL scene unavailable, switching to 2D showcase:', error);
  }

  render() {
    if (this.state.hasError) {
      return <FallbackGallery2D {...this.props.fallbackProps} />;
    }
    return this.props.children;
  }
}
