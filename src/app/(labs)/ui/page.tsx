"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"

import { EdgeLight } from "@/components/edge-light"

import { DrawerUI } from "./components/drawer"
import { ModalUI } from "./components/modal"

export default function UIComponent() {
  const [state, setState] = useState(false)
  return (
    <>
      <EdgeLight />

      <section className='max-w-8xl mx-auto flex flex-col gap-6'>
        <div className='flex gap-6'>
          <DrawerUI />
          <ModalUI />
          <button onClick={() => setState(!state)}>Click</button>
        </div>

        <AnimatePresence mode='wait'>
          {state && (
            <motion.div
              className='size-16 bg-white'
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
            />
          )}
        </AnimatePresence>
      </section>
    </>
  )
}
