"use client"

import { motion } from "framer-motion"

import { EdgeLight } from "@/components/edge-light"

import { DrawerUI } from "./components/drawer"
import { ModalUI } from "./components/modal"

export default function UIComponent() {
  return (
    <>
      <EdgeLight />

      <section className='max-w-8xl mx-auto flex flex-col gap-6'>
        <div className='flex gap-6'>
          <DrawerUI />
          <ModalUI />
        </div>

        <motion.div
          initial={{ opacity: 0, y: -10, transition: { duration: 0.8 } }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10, transition: { duration: 0.2 } }}
        />
      </section>
    </>
  )
}
