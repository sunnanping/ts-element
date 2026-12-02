import { describe, it, expect, vi, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { Rate } from '../src/rate/Rate'
import { Switch } from '../src/switch/Switch'
import { InputOTP } from '../src/input-otp/InputOTP'
import { Input } from '../src/input/Input'
import { InputNumber } from '../src/input-number/InputNumber'
import { Slider } from '../src/slider/Slider'

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('Rate gaps', () => {
  it('handles hover preview with half stars and clicking', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 20,
      height: 20,
      top: 0,
      left: 0,
      right: 20,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect)
    const wrapper = mount(Rate, { props: { allowHalf: true, modelValue: 1 } })
    const star = wrapper.findAll('.ts-rate__star')[2]
    await star.trigger('mousemove', { clientX: 5 })
    expect(wrapper.findAll('.ts-rate__star')[2].classes()).toContain('is-hover')
    await star.trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([2.5])
    await star.trigger('mouseleave')
    expect(wrapper.findAll('.ts-rate__star')[2].classes()).not.toContain('is-hover')
  })

  it('ignores clicks when disabled or readonly', async () => {
    const disabled = mount(Rate, { props: { disabled: true } })
    await disabled.findAll('.ts-rate__star')[0].trigger('click')
    expect(disabled.emitted('update:modelValue')).toBeFalsy()
    const readonly = mount(Rate, { props: { readonly: true, modelValue: 2 } })
    await readonly.findAll('.ts-rate__star')[1].trigger('click')
    expect(readonly.emitted('update:modelValue')).toBeFalsy()
  })

  it('renders score and text with fallbacks', () => {
    const score = mount(Rate, {
      props: { modelValue: 3, showScore: true, scoreTemplate: '得分 {value}' },
    })
    expect(score.find('.ts-rate__text').text()).toBe('得分 3')
    const text = mount(Rate, {
      props: { modelValue: 1.4, showText: true, texts: ['一', '', '三'] },
    })
    expect(text.find('.ts-rate__text').text()).toBe('')
    const text2 = mount(Rate, { props: { modelValue: 5, showText: true, texts: ['一'] } })
    expect(text2.find('.ts-rate__text').text()).toBe('一')
  })

  it('ignores hover on disabled and computes right-half / whole-star clicks', async () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 20,
      height: 20,
      top: 0,
      left: 0,
      right: 20,
      bottom: 20,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect)
    const disabled = mount(Rate, { props: { disabled: true, modelValue: 1 } })
    await disabled.findAll('.ts-rate__star')[0].trigger('mousemove', { clientX: 5 })
    expect(disabled.findAll('.ts-rate__star')[0].classes()).not.toContain('is-hover')

    const half = mount(Rate, { props: { allowHalf: true } })
    await half.findAll('.ts-rate__star')[2].trigger('mousemove', { clientX: 18 })
    await half.findAll('.ts-rate__star')[2].trigger('click')
    expect(half.emitted('update:modelValue')?.[0]).toEqual([3])

    const whole = mount(Rate)
    await whole.findAll('.ts-rate__star')[3].trigger('click')
    expect(whole.emitted('update:modelValue')?.[0]).toEqual([4])
  })

  it('falls back for unknown size and uses disabled colors', () => {
    const wrapper = mount(Rate, {
      props: {
        size: 'huge' as never,
        modelValue: 5,
        disabled: true,
        color: '',
        disabledVoidColor: '',
        voidColor: '',
      },
    })
    expect(wrapper.find('.ts-rate').classes()).toContain('ts-rate--huge')
    expect(wrapper.find('.ts-rate__star').exists()).toBe(true)
    const readonly = mount(Rate, {
      props: { readonly: true, modelValue: 5, disabledVoidColor: '#111' },
    })
    expect(readonly.find('.ts-rate').exists()).toBe(true)
    const colored = mount(Rate, {
      props: { modelValue: 2, activeTextColor: '', color: '#123', voidColor: '#456' } as never,
    })
    expect(colored.find('.ts-rate').exists()).toBe(true)
  })
})

describe('Switch gaps', () => {
  it('runs beforeChange hooks in all outcomes', async () => {
    const ok = mount(Switch, { props: { beforeChange: () => true } })
    await ok.trigger('click')
    expect(ok.emitted('update:modelValue')?.[0]).toEqual([true])

    const reject = mount(Switch, { props: { beforeChange: async () => false } })
    await reject.trigger('click')
    await nextTick()
    expect(reject.emitted('update:modelValue')).toBeFalsy()

    const boom = mount(Switch, {
      props: {
        beforeChange: () => {
          throw new Error('boom')
        },
      },
    })
    await boom.trigger('click')
    expect(boom.emitted('update:modelValue')).toBeFalsy()
  })

  it('renders loading, string width and inline prompt', () => {
    const loading = mount(Switch, { props: { loading: true } })
    expect(loading.find('.ts-icon-Loading').exists()).toBe(true)
    const inline = mount(Switch, {
      props: { inlinePrompt: true, modelValue: true, activeText: 'ON', width: '80px' },
    })
    expect(inline.find('.ts-switch__label').text()).toBe('ON')
    expect(inline.attributes('style')).toContain('width: 80px')
    const inactive = mount(Switch, { props: { modelValue: false, inactiveText: 'OFF' } })
    expect(inactive.find('.ts-switch__label').text()).toBe('OFF')
  })

  it('ignores click when disabled and toggles from active state', async () => {
    const wrapper = mount(Switch, { props: { disabled: true } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()
    const active = mount(Switch, { props: { modelValue: true } })
    await active.trigger('click')
    expect(active.emitted('update:modelValue')?.[0]).toEqual([false])
  })
})

describe('InputOTP gaps', () => {
  it('moves focus state back on empty backspace and uses numeric mode', async () => {
    const wrapper = mount(InputOTP, { props: { length: 4, type: 'number' } })
    const inputs = wrapper.findAll('input')
    expect(inputs[0].attributes('inputmode')).toBe('numeric')
    await inputs[2].trigger('focus')
    await inputs[2].trigger('keydown', { key: 'Backspace' })
    expect(wrapper.findAll('input')).toHaveLength(4)
    await inputs[0].trigger('keydown', { key: 'Backspace' })
    await inputs[3].trigger('input')
  })

  it('emits finish when every input is filled', async () => {
    const wrapper = mount(InputOTP, { props: { length: 4 } })
    const inputs = wrapper.findAll('input')
    for (let i = 0; i < inputs.length; i++) {
      ;(inputs[i].element as HTMLInputElement).value = String(i + 1)
      await inputs[i].trigger('input')
    }
    expect(wrapper.emitted('finish')?.[0]).toEqual(['1234'])
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['1234'])
  })

  it('renders password and text inputs', () => {
    const pwd = mount(InputOTP, { props: { type: 'password' } })
    expect(pwd.find('input').attributes('type')).toBe('password')
    const text = mount(InputOTP, { props: { type: 'text', placeholder: 'x', separated: true } })
    expect(text.find('input').attributes('type')).toBe('text')
  })
})

describe('Input gaps', () => {
  it('syncs model value changes and handles null-ish values', async () => {
    const wrapper = mount(Input, { props: { modelValue: 'a' } })
    await wrapper.setProps({ modelValue: 'b' })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('b')
    await wrapper.setProps({ modelValue: undefined as never })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
  })

  it('emits focus, input, keydown, blur and handles null model value', async () => {
    const wrapper = mount(Input, { props: { modelValue: null as never } })
    const input = wrapper.find('input')
    expect((input.element as HTMLInputElement).value).toBe('')
    await input.trigger('focus')
    expect(wrapper.emitted('focus')).toBeTruthy()
    await input.setValue('abc')
    expect(wrapper.emitted('input')?.[0]?.[0]).toBe('abc')
    await input.trigger('keydown', { key: 'Enter' })
    expect(wrapper.emitted('keydown')).toBeTruthy()
    await input.trigger('blur')
    expect(wrapper.emitted('blur')).toBeTruthy()
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['abc'])
    await wrapper.setProps({ modelValue: null as never })
    await wrapper.setProps({ modelValue: 'def' })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('def')
  })

  it('renders textarea without and with maxlength', () => {
    const plain = mount(Input, { props: { type: 'textarea' } })
    expect(plain.find('.ts-input__count').exists()).toBe(false)
    const counted = mount(Input, { props: { type: 'textarea', maxlength: 10, modelValue: 'abc' } })
    expect(counted.find('.ts-input__count').text()).toBe('3/10')
  })

  it('renders all slot-based affixes', () => {
    const wrapper = mount(Input, {
      slots: {
        prepend: () => h('span', 'pre'),
        prefix: () => h('span', 'prefix'),
        prefixInner: () => h('span', 'inner'),
        suffix: () => h('span', 'suffix'),
        append: () => h('span', 'app'),
      },
    })
    expect(wrapper.find('.ts-input__prepend').text()).toBe('pre')
    expect(wrapper.find('.ts-input__prefix').text()).toBe('prefix')
    expect(wrapper.find('.ts-input__prefix-inner').text()).toBe('inner')
    expect(wrapper.find('.ts-input__suffix').text()).toBe('suffix')
    expect(wrapper.find('.ts-input__append').text()).toBe('app')
  })

  it('renders prop-based affixes and suffix icon', () => {
    const wrapper = mount(Input, {
      props: {
        prepend: 'pre',
        prefixIcon: 'Search',
        prefix: 'p',
        suffix: 's',
        suffixIcon: 'Close',
        append: 'app',
      },
    })
    expect(wrapper.find('.ts-input__prepend').text()).toBe('pre')
    expect(wrapper.find('.ts-icon-Search').exists()).toBe(true)
    expect(wrapper.find('.ts-input__prefix-inner').text()).toBe('p')
    expect(wrapper.find('.ts-input__suffix').text()).toBe('s')
    expect(wrapper.find('.ts-input__suffix-icon').exists()).toBe(true)
    expect(wrapper.find('.ts-input__append').text()).toBe('app')
  })

  it('hides suffix icon while password is visible and toggles it', async () => {
    const wrapper = mount(Input, {
      props: { type: 'password', showPassword: true, suffixIcon: 'Close', modelValue: 'x' },
    })
    expect(wrapper.find('.ts-input__suffix-icon').exists()).toBe(false)
    await wrapper.find('.ts-input__password').trigger('click')
    expect(wrapper.find('.ts-input__password').exists()).toBe(true)
    await wrapper.find('.ts-input__clear, .ts-input__password').trigger('click')
  })

  it('clears only when enabled and non-disabled', async () => {
    const wrapper = mount(Input, { props: { clearable: true, modelValue: 'x' } })
    await wrapper.find('.ts-input__clear').trigger('click')
    expect(wrapper.emitted('clear')).toBeTruthy()
    const disabled = mount(Input, {
      props: { clearable: true, disabled: true, modelValue: 'x' },
    })
    expect(disabled.find('.ts-input__clear').exists()).toBe(false)
  })
})

describe('InputNumber gaps', () => {
  it('applies precision from step and explicit precision', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 1.25, step: 0.1, max: 10 } })
    await wrapper.find('.ts-input-number__increase').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([1.4])
    await wrapper.find('.ts-input-number__decrease').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[1]).toEqual([1.2])

    const explicit = mount(InputNumber, { props: { modelValue: 1, precision: 2, max: 10 } })
    await explicit.find('.ts-input-number__increase').trigger('click')
    expect(explicit.emitted('update:modelValue')?.[0]).toEqual([2])

    const input = explicit.find('input')
    await input.trigger('focus')
    await input.setValue('1.239')
    await input.trigger('blur')
    expect(explicit.emitted('update:modelValue')?.at(-1)).toEqual([1.24])
    await explicit.find('.ts-input-number__decrease').trigger('click')

    const derived = mount(InputNumber, { props: { modelValue: 1, step: 0.1, max: 10 } })
    const derivedInput = derived.find('input')
    await derivedInput.setValue('1.239')
    await derivedInput.trigger('blur')
    expect(derived.emitted('update:modelValue')?.at(-1)).toEqual([1.2])
  })

  it('ignores model value sync while focused', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 1 } })
    const input = wrapper.find('input')
    await input.trigger('focus')
    await wrapper.setProps({ modelValue: 5 })
    expect((input.element as HTMLInputElement).value).toBe('1')
    await input.trigger('blur')
    await wrapper.setProps({ modelValue: undefined as never })
    expect((wrapper.find('input').element as HTMLInputElement).value).toBe('')
  })

  it('parses empty, dash and invalid input', async () => {
    const wrapper = mount(InputNumber, { props: { modelValue: 1 } })
    const input = wrapper.find('input')
    await input.setValue('')
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([undefined])
    await input.setValue('-')
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([undefined])
    await input.setValue('abc')
    await input.trigger('blur')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([undefined])
    await input.trigger('input')
  })

  it('handles stepStrictly alignment relative to min', async () => {
    const down = mount(InputNumber, {
      props: { modelValue: 4, min: 0, max: 100, step: 3, stepStrictly: true },
    })
    await down.find('.ts-input-number__increase').trigger('click')
    expect(down.emitted('update:modelValue')?.[0]).toEqual([3])

    const up = mount(InputNumber, {
      props: { modelValue: 5, min: 0, max: 100, step: 3, stepStrictly: true },
    })
    await up.find('.ts-input-number__increase').trigger('click')
    expect(up.emitted('update:modelValue')?.[0]).toEqual([6])

    // min 为默认 -Infinity 时以 0 为基准
    const infiniteMin = mount(InputNumber, {
      props: { modelValue: 4, step: 3, stepStrictly: true },
    })
    await infiniteMin.find('.ts-input-number__increase').trigger('click')
    expect(infiniteMin.emitted('update:modelValue')?.[0]).toEqual([3])

    // remainder 为 0 时按整步长增加
    const aligned = mount(InputNumber, {
      props: { modelValue: 6, min: 0, step: 3, stepStrictly: true },
    })
    await aligned.find('.ts-input-number__increase').trigger('click')
    expect(aligned.emitted('update:modelValue')?.[0]).toEqual([9])
    await aligned.setProps({ modelValue: null as never })
  })

  it('guards disabled controls and falls back to zero', async () => {
    const wrapper = mount(InputNumber, { props: { disabled: true, modelValue: 1 } })
    const inc = wrapper.find('.ts-input-number__increase')
    inc.element.removeAttribute('disabled')
    await inc.trigger('click')
    const dec = wrapper.find('.ts-input-number__decrease')
    dec.element.removeAttribute('disabled')
    await dec.trigger('click')
    expect(wrapper.emitted('update:modelValue')).toBeFalsy()

    const empty = mount(InputNumber)
    await empty.find('.ts-input-number__increase').trigger('click')
    expect(empty.emitted('update:modelValue')?.[0]).toEqual([1])
    const emptyDec = mount(InputNumber)
    await emptyDec.find('.ts-input-number__decrease').trigger('click')
    expect(emptyDec.emitted('update:modelValue')?.[0]).toEqual([-1])
  })

  it('renders right-side controls', () => {
    const wrapper = mount(InputNumber, { props: { controlsPosition: 'right' } })
    expect(wrapper.find('.ts-input-number__btn-group').exists()).toBe(true)
    expect(wrapper.find('.ts-icon-ArrowUp').exists()).toBe(true)
    expect(wrapper.find('.ts-icon-ArrowDown').exists()).toBe(true)
  })
})

describe('Slider gaps', () => {
  function mockRect(width = 100) {
    return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width,
      height: 10,
      top: 0,
      left: 0,
      right: width,
      bottom: 10,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    } as DOMRect)
  }

  it('falls back for a non-array range value and equal min/max', () => {
    const wrapper = mount(Slider, { props: { range: true, modelValue: 30 as never } })
    expect(wrapper.find('.ts-slider--range').exists()).toBe(true)
    const equal = mount(Slider, { props: { min: 10, max: 10, modelValue: 10 } })
    expect(equal.find('.ts-slider__bar-active').attributes('style')).toContain('width: 0%')
  })

  it('handles undefined range entries and non-range percentage', () => {
    const wrapper = mount(Slider, {
      props: { range: true, modelValue: [undefined, undefined] as never },
    })
    expect(wrapper.findAll('.ts-slider__handle')).toHaveLength(2)
    const single = mount(Slider, { props: { modelValue: 50 } })
    expect(single.find('.ts-slider__bar-active').attributes('style')).toContain('width: 50%')
  })

  it('renders stops with max appended and step <= 0', () => {
    const wrapper = mount(Slider, { props: { showStops: true, min: 0, max: 10, step: 3 } })
    expect(wrapper.findAll('.ts-slider__stop')).toHaveLength(5)
    const zero = mount(Slider, { props: { showStops: true, step: 0 } })
    expect(zero.find('.ts-slider__stops').exists()).toBe(false)
    const off = mount(Slider)
    expect(off.find('.ts-slider__stops').exists()).toBe(false)
  })

  it('renders marks for string, object, style-only and null marks', () => {
    const wrapper = mount(Slider, {
      props: {
        marks: {
          25: 'low',
          50: { label: 'mid' },
          75: { style: { color: 'red' } },
          90: null as never,
        } as never,
      },
    })
    const marks = wrapper.findAll('.ts-slider__mark')
    expect(marks[0].text()).toBe('low')
    expect(marks[1].text()).toBe('mid')
    expect(marks[2].text()).toBe('75')
    expect(marks[3].text()).toBe('90')
  })

  it('drags single and range handles and cleans up on mouseup', async () => {
    mockRect(100)
    const single = mount(Slider, { props: { modelValue: 50 } })
    await single.find('.ts-slider__handle').trigger('mousedown', { clientX: 50 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 70 }))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(single.emitted('update:modelValue')).toBeTruthy()
    expect(single.emitted('change')).toBeTruthy()

    const range = mount(Slider, { props: { range: true, modelValue: [40, 60] } })
    const handles = range.findAll('.ts-slider__handle')
    await handles[0].trigger('mousedown', { clientX: 40 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 90 }))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(range.emitted('update:modelValue')).toBeTruthy()

    await range.findAll('.ts-slider__handle')[1].trigger('mousedown', { clientX: 60 })
    window.dispatchEvent(new MouseEvent('mousemove', { clientX: 0 }))
    window.dispatchEvent(new MouseEvent('mouseup'))
    expect(range.emitted('update:modelValue')!.length).toBeGreaterThan(1)
  })

  it('ignores mousemove after unmount and disabled drag', async () => {
    mockRect(100)
    const wrapper = mount(Slider, { props: { modelValue: 50 } })
    await wrapper.find('.ts-slider__handle').trigger('mousedown', { clientX: 50 })
    wrapper.unmount()
    expect(() =>
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: 80 }))
    ).not.toThrow()
    window.dispatchEvent(new MouseEvent('mouseup'))

    const disabled = mount(Slider, { props: { disabled: true, modelValue: 10 } })
    await disabled.find('.ts-slider__handle').trigger('mousedown', { clientX: 10 })
    expect(disabled.emitted('update:modelValue')).toBeFalsy()
  })

  it('syncs when model value changes and shows tooltip placement', async () => {
    const wrapper = mount(Slider, { props: { modelValue: 10, tooltipVisible: true, placement: 'bottom' } })
    await wrapper.setProps({ modelValue: 20 })
    expect(wrapper.find('.ts-slider__tooltip').exists()).toBe(true)
    expect(wrapper.find('.ts-slider__tooltip').classes()).toContain('is-bottom')
  })
})