import React from 'react';
const ToggleButtonGroup = ({ children, value, onChange, size, exclusive, ...p }: any) => (
  <div {...p}>
    {React.Children.map(children, (child: any) =>
      React.isValidElement(child)
        ? React.cloneElement(child as React.ReactElement<any>, { _groupOnChange: onChange })
        : child
    )}
  </div>
);
export default ToggleButtonGroup;
