/*
  The MIT License
  
  Copyright (c) 2017-2019 EclipseSource Munich
  https://github.com/eclipsesource/jsonforms
  
  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:
  
  The above copyright notice and this permission notice shall be included in
  all copies or substantial portions of the Software.
  
  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
  THE SOFTWARE.
*/
import { CommonModule } from '@angular/common';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { JsonFormsAngularService, JsonFormsModule } from '@jsonforms/angular';
import { ControlElement, Id, updateI18n } from '@jsonforms/core';
import { TextControlRenderer, TextControlRendererTester } from '../src';
import {
  GetProps,
  TableRenderer,
  TableRendererTester,
} from '../src/library/other/table.renderer';
import { getJsonFormsService, setupMockStore } from './common';
import { createTesterContext } from './util';
import { MatTooltipModule } from '@angular/material/tooltip';

const uischema1: ControlElement = { type: 'Control', scope: '#' };
const uischema2: ControlElement = {
  type: 'Control',
  scope: '#/properties/my',
};
const uischemaWithSorting: ControlElement = {
  type: 'Control',
  scope: '#',
  options: {
    showSortButtons: true,
  },
};
const schema_object1 = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      foo: { type: 'string' },
      bar: { type: 'string' },
    },
  },
};
const schema_object2 = {
  type: 'object',
  properties: {
    my: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          foo: { type: 'string' },
          bar: { type: 'string' },
        },
      },
    },
  },
};
const schema_simple1 = {
  type: 'array',
  items: {
    type: 'string',
  },
};
const schema_simple2 = {
  type: 'object',
  properties: {
    my: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
  },
};
const renderers = [
  { tester: TextControlRendererTester, renderer: TextControlRenderer },
  { tester: TableRendererTester, renderer: TableRenderer },
];

describe('Table tester', () => {
  it('should succeed', () => {
    expect(
      TableRendererTester(
        uischema1,
        schema_object1,
        createTesterContext(schema_object1)
      )
    ).toBe(3);
    expect(
      TableRendererTester(
        uischema1,
        schema_simple1,
        createTesterContext(schema_simple1)
      )
    ).toBe(3);
    expect(
      TableRendererTester(
        uischema2,
        schema_object2,
        createTesterContext(schema_object2)
      )
    ).toBe(3);
    expect(
      TableRendererTester(
        uischema2,
        schema_simple2,
        createTesterContext(schema_simple2)
      )
    ).toBe(3);
  });
});
describe('Table', () => {
  let fixture: ComponentFixture<any>;
  let component: any;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TableRenderer,
        TextControlRenderer,
        GetProps,
        CommonModule,
        JsonFormsModule,
        MatCardModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatIconModule,
        MatInputModule,
        ReactiveFormsModule,
        MatTableModule,
        MatTooltipModule,
      ],
      providers: [JsonFormsAngularService],
    }).compileComponents();

    fixture = TestBed.createComponent(TableRenderer);
    component = fixture.componentInstance;
  }));

  it('renders object array on root', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_object1,
      data: [
        { foo: 'foo_1', bar: 'bar_1' },
        { foo: 'foo_2', bar: 'bar_2' },
      ],
      renderers,
    });
    fixture.detectChanges();
    component.ngOnInit();
    fixture.whenStable().then(() => {
      // 2 columns
      expect(fixture.nativeElement.querySelectorAll('th').length).toBe(3);
      // 1 head row and 2 data rows
      expect(fixture.nativeElement.querySelectorAll('tr').length).toBe(1 + 2);
      // 4 data entries
      expect(fixture.nativeElement.querySelectorAll('td').length).toBe(6);
    });
  }));
  it('renders object array on path', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema2,
      schema: schema_object2,
      data: {
        my: [
          { foo: 'foo_1', bar: 'bar_1' },
          { foo: 'foo_2', bar: 'bar_2' },
        ],
      },
      renderers,
    });

    fixture.detectChanges();
    component.ngOnInit();
    fixture.whenStable().then(() => {
      // 2 columns
      expect(fixture.nativeElement.querySelectorAll('th').length).toBe(3);
      // 1 head row and 2 data rows
      expect(fixture.nativeElement.querySelectorAll('tr').length).toBe(1 + 2);
      // 4 data entries
      expect(fixture.nativeElement.querySelectorAll('td').length).toBe(6);
    });
  }));

  it('renders one array description separately from item hints', () => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: {
        ...schema_simple1,
        description: 'List all contacts.',
        items: { type: 'string', description: 'Enter one contact.' },
      },
      data: ['Alice', 'Bob'],
      renderers,
    });
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    const descriptions = host.querySelectorAll('.table-container > p');
    expect(descriptions.length).toBe(1);
    expect(descriptions[0].textContent.trim()).toBe('List all contacts.');
    expect(host.querySelector('table').getAttribute('aria-describedby')).toBe(
      descriptions[0].id
    );
    host.querySelector('input').dispatchEvent(new Event('focus'));
    fixture.detectChanges();
    expect(host.querySelector('mat-hint').textContent.trim()).toBe(
      'Enter one contact.'
    );
  });

  it('renders the translated description even when the array is empty', () => {
    setupMockStore(fixture, {
      uischema: uischema2,
      schema: {
        type: 'object',
        properties: {
          my: { ...schema_simple1, description: 'List all contacts.' },
        },
      },
      data: { my: [] },
      renderers,
    });
    getJsonFormsService(component).updateI18n(
      updateI18n(
        'de',
        (key, fallback) =>
          key === 'my.description' ? 'Alle Kontakte.' : fallback,
        undefined
      )
    );
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('.table-container > p').textContent.trim()).toBe(
      'Alle Kontakte.'
    );
    expect(host.querySelector('table').getAttribute('aria-describedby')).toBe(
      host.querySelector('.table-container > p').id
    );
    expect(host.querySelectorAll('tbody tr').length).toBe(0);
  });

  [undefined, ''].forEach((description) => {
    it(`omits the description when it is ${JSON.stringify(
      description
    )}`, () => {
      setupMockStore(fixture, {
        uischema: uischema1,
        schema: { ...schema_simple1, description },
        data: ['Alice'],
        renderers,
      });
      fixture.detectChanges();

      const host: HTMLElement = fixture.nativeElement;
      expect(host.querySelector('.table-container > p')).toBeNull();
      expect(host.querySelector('table').hasAttribute('aria-describedby')).toBe(
        false
      );
    });
  });

  it('keeps description IDs separate for tables with the same scope and releases them on destroy', () => {
    const second = TestBed.createComponent(TableRenderer);
    const descriptionIds = [fixture, second].map((tableFixture) => {
      setupMockStore(tableFixture, {
        uischema: uischema1,
        schema: { ...schema_simple1, description: 'List all contacts.' },
        data: [],
        renderers,
      });
      tableFixture.detectChanges();
      const host: HTMLElement = tableFixture.nativeElement;
      const id = host.querySelector('p').id;
      expect(id).toBeTruthy();
      expect(host.querySelector('table').getAttribute('aria-describedby')).toBe(
        id
      );
      return id;
    });
    expect(descriptionIds[0]).not.toBe(descriptionIds[1]);

    const removeId = spyOn(Id, 'removeId').and.callThrough();
    fixture.destroy();
    expect(removeId).toHaveBeenCalledWith(descriptionIds[0]);
    expect(removeId).not.toHaveBeenCalledWith(descriptionIds[1]);
    second.detectChanges();
    expect(second.nativeElement.querySelector('p').id).toBe(descriptionIds[1]);
    second.destroy();
    expect(removeId).toHaveBeenCalledWith(descriptionIds[1]);
  });

  it('renders simple array on root', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_simple1,
      data: ['foo', 'bar'],
      renderers,
    });
    fixture.detectChanges();
    component.ngOnInit();
    fixture.whenStable().then(() => {
      // 1 column
      expect(fixture.nativeElement.querySelectorAll('th').length).toBe(2);
      // 1 head row and 2 data rows
      expect(fixture.nativeElement.querySelectorAll('tr').length).toBe(1 + 2);
      // 2 data entries
      expect(fixture.nativeElement.querySelectorAll('td').length).toBe(4);
    });
  }));
  it('renders simple array on path', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema2,
      schema: schema_simple2,
      data: { my: ['foo', 'bar'] },
      renderers,
    });
    fixture.detectChanges();
    component.ngOnInit();
    fixture.whenStable().then(() => {
      // 1 columns
      expect(fixture.nativeElement.querySelectorAll('th').length).toBe(2);
      // 1 head row and 2 data rows
      expect(fixture.nativeElement.querySelectorAll('tr').length).toBe(1 + 2);
      // 2 data entries
      expect(fixture.nativeElement.querySelectorAll('td').length).toBe(4);
    });
  }));

  it('can be disabled', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_object1,
      data: [{ foo: 'foo_1', bar: 'bar_1' }],
      renderers,
    });
    component.disabled = true;
    fixture.detectChanges();
    component.ngOnInit();
    fixture.whenStable().then(() => {
      expect(fixture.nativeElement.querySelectorAll('input').length).toBe(2);
      expect(
        fixture.nativeElement.querySelectorAll('input')[0].disabled
      ).toBeTruthy();
      expect(
        fixture.nativeElement.querySelectorAll('input')[1].disabled
      ).toBeTruthy();
    });
  }));
  it('should be enabled by default', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_object1,
      data: [{ foo: 'foo_1', bar: 'bar_1' }],
      renderers,
    });
    fixture.detectChanges();
    component.ngOnInit();
    fixture.whenStable().then(() => {
      component.add();
      expect(fixture.nativeElement.querySelectorAll('input').length).toBe(2);
      expect(fixture.nativeElement.querySelector('input').disabled).toBeFalsy();
    });
  }));

  it('renderer handles removing of rows', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_object1,
      data: [
        { foo: 'foo_1', bar: 'bar_1' },
        { foo: 'foo_2', bar: 'bar_2' },
      ],
      renderers,
    });

    fixture.detectChanges();
    component.ngOnInit();
    component.remove(0);
    component.remove(0);
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      // 1 row
      expect(fixture.nativeElement.querySelectorAll('tr').length).toBe(1 + 0);
    });
  }));

  it('renderer handles adding of rows', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_object1,
      data: [
        { foo: 'foo_1', bar: 'bar_1' },
        { foo: 'foo_2', bar: 'bar_2' },
      ],
      renderers,
    });

    fixture.detectChanges();
    component.ngOnInit();

    component.add();
    component.add();
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      // 3 row
      expect(fixture.nativeElement.querySelectorAll('tr').length).toBe(1 + 4);
    });
  }));

  it('when disabled doesnt render `add` nor `remove` icons', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_object1,
      data: [
        { foo: 'foo_1', bar: 'bar_1' },
        { foo: 'foo_2', bar: 'bar_2' },
      ],
      renderers,
    });
    component.disabled = true;
    fixture.detectChanges();

    component.ngOnInit();
    fixture.whenStable().then(() => {
      // 2 columns
      expect(fixture.nativeElement.querySelectorAll('th').length).toBe(2);
      // 2 rows
      expect(fixture.nativeElement.querySelectorAll('tr').length).toBe(1 + 2);
      // 2 data entries
      expect(fixture.nativeElement.querySelectorAll('td').length).toBe(4);
    });
  }));
  it('when options.showSortButtons is True, it should render sort buttons', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischemaWithSorting,
      schema: schema_simple1,
      data: ['foo', 'bar'],
      renderers,
    });
    component.disabled = false;
    fixture.detectChanges();

    component.ngOnInit();
    fixture.whenStable().then(() => {
      expect(fixture.nativeElement.querySelectorAll('.item-up').length).toBe(2);
      expect(fixture.nativeElement.querySelectorAll('.item-down').length).toBe(
        2
      );
    });
  }));
  it('when options.showSortButtons is False, it should NOT render sort buttons', waitForAsync(() => {
    setupMockStore(fixture, {
      uischema: uischema1,
      schema: schema_simple1,
      data: ['foo', 'bar'],
      renderers,
    });
    component.disabled = false;
    fixture.detectChanges();

    component.ngOnInit();
    fixture.whenStable().then(() => {
      expect(fixture.nativeElement.querySelectorAll('.item-up').length).toBe(0);
      expect(fixture.nativeElement.querySelectorAll('.item-down').length).toBe(
        0
      );
    });
  }));
});
